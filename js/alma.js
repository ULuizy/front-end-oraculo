"use strict";

// A alma do Oráculo: o núcleo (íris em SVG) e o céu (névoa e fagulhas em canvas).
// Um só laço de animação move tudo, para a respiração mudar de ritmo sem saltos.
// Para mexer na intensidade: AJUSTES (aqui) e as variáveis --alma-* do estilo.css.

const AJUSTES = {
  fagulhasPorArea: 1 / 12000, // fagulhas do fundo por pixel² de tela
  maximoDeFagulhas: 170,
  fagulhasDoNucleo: 14, // as que sobem perto do núcleo principal
  brilhoDaNevoa: 0.5, // 0 a 1: quanto a aurora do fundo aparece
  alcanceDoOlhar: 6.5, // quanto a pupila anda (o núcleo mede 100)
  inerciaDoOlhar: 0.11, // 0 a 1: menor = olhar mais lento
  olharSozinhoApos: 2200, // ms sem mexer o mouse até o olho passear sozinho
  piscarCada: [3500, 8000], // ms entre uma piscada e outra (sorteado)
  velocidadeDoCeu: 1.7, // fagulhas e névoa: 1 = calmo, 2 = agitado
  suavidadeDoEstado: 0.035, // 0 a 1: quão rápido a alma muda de humor
  calmaReduzida: 0.85, // com "movimento reduzido" no sistema: velocidade e fagulhas (0 = parada)
};

// como a alma se comporta em cada estado; os valores se misturam aos poucos
const ESTADOS = {
  repouso: { ritmo: 4.4, giro: 0.13, brilho: 0.95, atracao: 0, subida: 1 },
  ouvindo: { ritmo: 3.2, giro: 0.2, brilho: 1.1, atracao: 0, subida: 1.2 },
  pensando: { ritmo: 1.5, giro: 0.7, brilho: 1.3, atracao: 1, subida: 0.6 },
  respondendo: { ritmo: 1.15, giro: 0.32, brilho: 1.2, atracao: 0, subida: 1.4 },
  lembrando: { ritmo: 2.1, giro: 0.3, brilho: 1.4, atracao: 0, subida: 1.7 },
  atencao: { ritmo: 3.2, giro: 0.1, brilho: 0.9, atracao: 0, subida: 0.8 },
};

const CORES = {
  ciano: [111, 227, 255],
  violeta: [150, 130, 255],
  indigo: [96, 98, 230],
  dourado: [245, 213, 138],
  ambar: [242, 196, 109],
};

const Alma = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  const nucleos = new Set(); // os que se mexem; os antigos da conversa ficam parados
  const fagulhas = [];
  const efemeras = []; // ecos, ondas e clarões: nascem, vivem um pouco e somem
  const ponteiro = { x: innerWidth / 2, y: innerHeight * 0.3 };
  const atual = { ...ESTADOS.repouso };
  let alvoDoEstado = ESTADOS.repouso;
  let nomeDoEstado = "repouso";
  let principal = null; // o núcleo para onde as fagulhas vão
  let ultimoMovimento = 0; // quando o mouse mexeu pela última vez
  let ondeOlhaSozinho = null; // ponto que o olho escolhe quando ninguém mexe o mouse
  let proximaOlhada = 0;
  let piscada = 0; // 0 = aberto, 1 = fechado
  let proximaPiscada = performance.now() + 2500;
  let fase = 0;
  let pulso = 0;
  let quadro = 0;
  let ultimo = 0;
  let ceu, nevoa, grao, pincel, pincelDaNevoa, brilhoPronto;
  let largura = 0;
  let altura = 0;

  function elemento(tag, atributos = {}, filhos = []) {
    const criado = document.createElementNS(NS, tag);
    for (const [nome, valor] of Object.entries(atributos)) criado.setAttribute(nome, valor);
    criado.append(...filhos);
    return criado;
  }

  /** Um núcleo novo. "vivo" = respira, gira e olha; sem isso, só o brilho parado. */
  function criar(classe = "", vivo = true) {
    const estrias = [];
    for (let i = 0; i < 28; i++) {
      const angulo = (i / 28) * Math.PI * 2;
      const dentro = 9.5 + (i % 3);
      estrias.push(elemento("line", {
        x1: (Math.cos(angulo) * dentro).toFixed(2), y1: (Math.sin(angulo) * dentro).toFixed(2),
        x2: (Math.cos(angulo) * 20.5).toFixed(2), y2: (Math.sin(angulo) * 20.5).toFixed(2),
      }));
    }
    const partes = {
      aura: elemento("g", { class: "n-aura" }, [elemento("circle", { r: 49, fill: "url(#g-halo)" })]),
      anelDeFora: elemento("g", { class: "n-anel" }, [elemento("circle", { r: 41.5, class: "n-anel-fora" })]),
      anelDeDentro: elemento("g", { class: "n-anel" }, [elemento("circle", { r: 34.5, class: "n-anel-dentro" })]),
      fios: elemento("g", { class: "n-fios" }, [
        elemento("path", { d: "M-30 -12 A32 32 0 0 1 14 -29" }),
        elemento("path", { d: "M27 14 A30 30 0 0 1 -6 30" }),
        elemento("path", { d: "M-22 24 A33 33 0 0 1 -32 -4" }),
      ]),
      iris: elemento("g", { class: "n-iris" }, [
        elemento("circle", { r: 26, class: "n-brilho" }),
        elemento("circle", { r: 22, fill: "url(#g-iris)" }),
        elemento("g", { class: "n-estrias" }, estrias),
        elemento("circle", { r: 22, class: "n-borda" }),
      ]),
      olhar: elemento("g", { class: "n-olhar" }, [
        elemento("circle", { r: 8.2, class: "n-pupila" }),
        elemento("circle", { cx: -2.7, cy: -2.9, r: 2.1, class: "n-reflexo" }),
        elemento("circle", { cx: 2.4, cy: 2.6, r: 0.9, class: "n-reflexo" }),
      ]),
    };
    const svg = elemento("svg", { viewBox: "-50 -50 100 100", class: `nucleo ${classe}`, "aria-hidden": "true" },
      Object.values(partes));
    const registro = { svg, partes, olho: { x: 0, y: 0 }, giro: Math.random() * 360, desvio: Math.random() * 10 };
    svg.registro = registro;
    if (vivo) nucleos.add(registro);
    desenharNucleo(registro, 0);
    return svg;
  }

  /** Para de mexer (as respostas antigas ficam paradas, para não pesar). */
  function aquietar(svg) {
    if (svg?.registro) nucleos.delete(svg.registro);
  }

  function definirPrincipal(svg) {
    principal = svg?.registro ?? null;
  }

  function estado(nome) {
    if (!ESTADOS[nome] || nome === nomeDoEstado) return;
    nomeDoEstado = nome;
    alvoDoEstado = ESTADOS[nome];
    document.body.dataset.alma = nome;
  }

  function centro(registro) {
    const caixa = registro?.svg.getBoundingClientRect();
    if (!caixa || !caixa.width) return null;
    return { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, raio: caixa.width / 2 };
  }

  function centroDoElemento(elemento) {
    const caixa = elemento.getBoundingClientRect();
    return { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, caixa };
  }

  // --- efeitos que nascem de um acontecimento ---

  /** Um texto chegou: um pulso curto de luz. */
  function pulsar() {
    pulso = Math.min(pulso + 0.35, 1);
  }

  /** A memória mudou: clarão dourado e fagulhas saindo do núcleo e da mensagem até ele. */
  function lembrar(deOnde) {
    const anterior = nomeDoEstado;
    estado("lembrando");
    setTimeout(() => nomeDoEstado === "lembrando" && estado(anterior === "lembrando" ? "repouso" : anterior), 1800);
    const meio = centro(principal);
    if (!meio || reduzido.matches) return;
    for (let i = 0; i < 16; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const forca = 1.2 + Math.random() * 1.8; // saem logo do núcleo, para não virar uma mancha
      efemeras.push({
        x: meio.x, y: meio.y, vx: Math.cos(angulo) * forca, vy: Math.sin(angulo) * forca - 0.3,
        vida: 0.75, gasto: 0.012 + Math.random() * 0.01, r: 0.8 + Math.random() * 1.2,
        cor: Math.random() < 0.6 ? CORES.dourado : CORES.violeta,
      });
    }
    if (deOnde) ecoar(deOnde, CORES.dourado, 10);
  }

  /** Pontos de luz saem de um elemento e voam até o núcleo. */
  function ecoar(deOnde, cor = CORES.ciano, quantos = 12) {
    if (reduzido.matches) return;
    const { caixa } = centroDoElemento(deOnde);
    for (let i = 0; i < quantos; i++) {
      efemeras.push({
        x: caixa.left + Math.random() * caixa.width, y: caixa.top + Math.random() * caixa.height,
        vx: (Math.random() - 0.5) * 0.6, vy: -Math.random() * 0.6, vida: 1, gasto: 0.006,
        r: 0.9 + Math.random() * 1.3, cor, buscaNucleo: true, atraso: i * 3,
      });
    }
  }

  // --- o céu ---

  function prepararCeu() {
    ceu = document.getElementById("ceu");
    nevoa = document.getElementById("nevoa");
    grao = document.getElementById("grao");
    pincel = ceu.getContext("2d");
    pincelDaNevoa = nevoa.getContext("2d");
    brilhoPronto = document.createElement("canvas"); // uma fagulha desenhada uma vez e copiada
    brilhoPronto.width = brilhoPronto.height = 32;
    const p = brilhoPronto.getContext("2d");
    const degrade = p.createRadialGradient(16, 16, 0, 16, 16, 16);
    degrade.addColorStop(0, "rgba(255,255,255,1)");
    degrade.addColorStop(0.25, "rgba(255,255,255,.55)");
    degrade.addColorStop(1, "rgba(255,255,255,0)");
    p.fillStyle = degrade;
    p.fillRect(0, 0, 32, 32);
    redimensionar();
    addEventListener("resize", redimensionar);
  }

  function redimensionar() {
    const densidade = Math.min(devicePixelRatio || 1, 2);
    largura = innerWidth;
    altura = innerHeight;
    ceu.width = largura * densidade;
    ceu.height = altura * densidade;
    pincel.setTransform(densidade, 0, 0, densidade, 0, 0);
    nevoa.width = Math.ceil(largura / 8); // a névoa é borrada mesmo: baixa resolução basta
    nevoa.height = Math.ceil(altura / 8);
    desenharGrao();
    const calma = reduzido.matches ? AJUSTES.calmaReduzida : 1;
    const quantas = Math.min(AJUSTES.maximoDeFagulhas, Math.round(largura * altura * AJUSTES.fagulhasPorArea * calma));
    while (fagulhas.length < quantas) fagulhas.push(novaFagulha(true));
    fagulhas.length = quantas;
    desenharTudo(0);
  }

  function desenharGrao() {
    const ladrilho = document.createElement("canvas");
    ladrilho.width = ladrilho.height = 160;
    const p = ladrilho.getContext("2d");
    const pontos = p.createImageData(160, 160);
    for (let i = 0; i < pontos.data.length; i += 4) {
      const v = Math.random() * 255;
      pontos.data[i] = pontos.data[i + 1] = pontos.data[i + 2] = v;
      pontos.data[i + 3] = 255;
    }
    p.putImageData(pontos, 0, 0);
    grao.width = largura;
    grao.height = altura;
    const g = grao.getContext("2d");
    g.fillStyle = g.createPattern(ladrilho, "repeat");
    g.fillRect(0, 0, largura, altura);
  }

  function novaFagulha(emQualquerAltura, perto = null) {
    const cores = [CORES.ciano, CORES.violeta, CORES.violeta, CORES.indigo];
    return {
      x: perto ? perto.x + (Math.random() - 0.5) * perto.raio * 2.4 : Math.random() * largura,
      y: perto ? perto.y + perto.raio * (0.2 + Math.random()) : emQualquerAltura ? Math.random() * altura : altura + 10,
      vx: 0, vy: -(0.08 + Math.random() * 0.28) * AJUSTES.velocidadeDoCeu,
      r: 0.5 + Math.random() * Math.random() * 2.2,
      a: 0.25 + Math.random() * 0.55,
      fase: Math.random() * Math.PI * 2,
      pisca: Math.random() < 0.25 ? 0.6 + Math.random() * 1.8 : 0,
      cor: cores[Math.floor(Math.random() * cores.length)],
      doNucleo: Boolean(perto),
    };
  }

  function desenharNevoa(respiro) {
    const w = nevoa.width;
    const h = nevoa.height;
    const p = pincelDaNevoa;
    const t = (performance.now() / 1000) * AJUSTES.velocidadeDoCeu;
    p.clearRect(0, 0, w, h);
    const forca = AJUSTES.brilhoDaNevoa * (0.82 + respiro * 0.18) * atual.brilho;
    const manchas = [
      [CORES.violeta, 0.30 + Math.sin(t / 47) * 0.14, 0.22 + Math.cos(t / 53) * 0.1, 0.75, 0.22],
      [CORES.indigo, 0.78 + Math.cos(t / 61) * 0.12, 0.62 + Math.sin(t / 43) * 0.12, 0.85, 0.2],
      [CORES.ciano, 0.55 + Math.sin(t / 71) * 0.2, 0.95 + Math.cos(t / 59) * 0.08, 0.6, 0.1],
    ];
    for (const [cor, x, y, raio, alfa] of manchas) {
      const r = raio * Math.max(w, h);
      const degrade = p.createRadialGradient(x * w, y * h, 0, x * w, y * h, r);
      degrade.addColorStop(0, `rgba(${cor},${alfa * forca})`);
      degrade.addColorStop(1, `rgba(${cor},0)`);
      p.fillStyle = degrade;
      p.fillRect(0, 0, w, h);
    }
    const meio = centro(principal); // a luz do núcleo vaza para o fundo
    if (meio) {
      const r = meio.raio * 5 / 8;
      const degrade = p.createRadialGradient(meio.x / 8, meio.y / 8, 0, meio.x / 8, meio.y / 8, r);
      degrade.addColorStop(0, `rgba(${CORES.ciano},${0.12 * forca})`);
      degrade.addColorStop(1, `rgba(${CORES.ciano},0)`);
      p.fillStyle = degrade;
      p.fillRect(0, 0, w, h);
    }
  }

  function desenharFagulhas(passo) {
    const p = pincel;
    const meio = centro(principal);
    const t = performance.now() / 1000;
    p.clearRect(0, 0, largura, altura);
    p.globalCompositeOperation = "lighter";
    for (let i = 0; i < fagulhas.length; i++) {
      const f = fagulhas[i];
      f.fase += 0.01 * passo;
      f.vx += Math.sin(f.fase + i) * 0.005 * passo;
      f.vx *= 0.985;
      if (meio && atual.atracao > 0.02) { // pensando: as fagulhas mergulham no núcleo
        const dx = meio.x - f.x;
        const dy = meio.y - f.y;
        const distancia = Math.hypot(dx, dy) || 1;
        const puxa = atual.atracao * Math.min(1, 260 / distancia) * 0.045;
        f.vx += (dx / distancia) * puxa * passo;
        f.vy += (dy / distancia) * puxa * passo;
        f.vx *= 0.97;
        f.vy *= 0.97;
        if (distancia < meio.raio * 0.5) Object.assign(f, novaFagulha(false));
      } else {
        f.vy += (-(0.08 + f.r * 0.08) * atual.subida * AJUSTES.velocidadeDoCeu - f.vy) * 0.02 * passo;
      }
      f.x += f.vx * passo;
      f.y += f.vy * passo;
      const longeDoNucleo = f.doNucleo && meio && Math.abs(f.y - meio.y) > meio.raio * 3.2;
      if (f.y < -12 || f.x < -12 || f.x > largura + 12 || longeDoNucleo) {
        const perto = i < AJUSTES.fagulhasDoNucleo && meio ? meio : null;
        Object.assign(f, novaFagulha(false, perto));
      }
      const brilho = f.pisca ? 0.55 + 0.45 * Math.sin(t * f.pisca * 3 + f.fase * 7) : 1;
      espalhar(f.x, f.y, f.r, f.a * brilho * atual.brilho, f.cor);
    }
    for (let i = efemeras.length - 1; i >= 0; i--) {
      const e = efemeras[i];
      if (e.atraso > 0) {
        e.atraso -= passo;
        continue;
      }
      if (e.buscaNucleo && meio) {
        const dx = meio.x - e.x;
        const dy = meio.y - e.y;
        const distancia = Math.hypot(dx, dy) || 1;
        e.vx += (dx / distancia) * 0.09 * passo;
        e.vy += (dy / distancia) * 0.09 * passo;
        e.vx *= 0.95;
        e.vy *= 0.95;
        if (distancia < meio.raio * 0.4) e.vida = 0;
      } else {
        e.vx *= 0.975;
        e.vy *= 0.975;
      }
      e.x += e.vx * passo;
      e.y += e.vy * passo;
      e.vida -= e.gasto * passo;
      if (e.vida <= 0) efemeras.splice(i, 1);
      else espalhar(e.x, e.y, e.r * 1.4, e.vida, e.cor);
    }
    p.globalCompositeOperation = "source-over";
  }

  function espalhar(x, y, r, alfa, cor) {
    const tamanho = r * 7;
    pincel.globalAlpha = Math.max(0, Math.min(1, alfa));
    pincel.drawImage(tingido(cor), x - tamanho / 2, y - tamanho / 2, tamanho, tamanho);
  }

  const tingidos = new Map();
  function tingido(cor) { // uma cópia da fagulha em cada cor, feita uma vez
    if (!tingidos.has(cor)) {
      const c = document.createElement("canvas");
      c.width = c.height = 32;
      const p = c.getContext("2d");
      p.drawImage(brilhoPronto, 0, 0);
      p.globalCompositeOperation = "source-in";
      p.fillStyle = `rgb(${cor})`;
      p.fillRect(0, 0, 32, 32);
      p.globalCompositeOperation = "destination-over";
      p.globalAlpha = 0.9;
      p.drawImage(brilhoPronto, 12, 12, 8, 8); // centro mais claro
      tingidos.set(cor, c);
    }
    return tingidos.get(cor);
  }

  // --- o núcleo ---

  function desenharNucleo(registro, respiro) {
    const { partes, olho } = registro;
    const forte = atual.brilho + pulso * 0.4;
    const escala = 1 + respiro * 0.045 + pulso * 0.03;
    partes.aura.setAttribute("transform", `scale(${(0.9 + respiro * 0.12 + pulso * 0.08).toFixed(4)})`);
    partes.aura.setAttribute("opacity", Math.min(1, 0.55 + respiro * 0.3 * forte).toFixed(3));
    // os anéis seguem o olhar um pouco (mais perto, mais se movem): dá profundidade
    partes.anelDeFora.setAttribute("transform", `translate(${(olho.x * 0.22).toFixed(2)} ${(olho.y * 0.22).toFixed(2)}) rotate(${registro.giro.toFixed(2)})`);
    partes.anelDeDentro.setAttribute("transform", `translate(${(olho.x * 0.4).toFixed(2)} ${(olho.y * 0.4).toFixed(2)}) rotate(${(-registro.giro * 1.6 + registro.desvio).toFixed(2)})`);
    const balanco = Math.sin(fase * 0.7 + registro.desvio) * 10;
    partes.fios.setAttribute("transform", `rotate(${(registro.giro * 0.7 + balanco).toFixed(2)}) scale(${(1 + respiro * 0.03).toFixed(4)})`);
    partes.fios.setAttribute("opacity", (0.35 + respiro * 0.35 * forte).toFixed(3));
    const aberto = 1 - piscada * 0.92;
    partes.iris.setAttribute("transform", `translate(${(olho.x * 0.55).toFixed(2)} ${(olho.y * 0.55).toFixed(2)}) scale(${escala.toFixed(4)} ${(escala * aberto).toFixed(4)})`);
    const pupila = 1 - respiro * 0.1 + atual.atracao * 0.12 + pulso * 0.15; // a pupila também respira
    partes.olhar.setAttribute("transform", `translate(${olho.x.toFixed(2)} ${(olho.y * aberto).toFixed(2)}) scale(${pupila.toFixed(4)} ${(pupila * aberto).toFixed(4)})`);
  }

  /** Sem ninguém mexer o mouse, o olho passeia: olha um ponto, depois outro. */
  function paraOndeOlhar(agora) {
    const campo = document.getElementById("campo");
    if (nomeDoEstado === "ouvindo" && campo?.offsetParent) { // quem digita tem a atenção dela
      const caixa = campo.getBoundingClientRect();
      return { x: caixa.left + Math.min(caixa.width, campo.value.length * 8), y: caixa.top + caixa.height / 2 };
    }
    if (agora - ultimoMovimento < AJUSTES.olharSozinhoApos) return ponteiro;
    if (!ondeOlhaSozinho || agora > proximaOlhada) {
      ondeOlhaSozinho = { x: Math.random() * largura, y: Math.random() * altura };
      proximaOlhada = agora + 900 + Math.random() * 2600;
    }
    return ondeOlhaSozinho;
  }

  function atualizarPiscada(agora, passo) {
    if (agora > proximaPiscada) { // fecha e abre em uns 180 ms
      piscada = Math.min(1, piscada + 0.35 * passo);
      if (piscada >= 1) {
        const [menor, maior] = AJUSTES.piscarCada;
        proximaPiscada = agora + menor + Math.random() * (maior - menor);
      }
    } else {
      piscada = Math.max(0, piscada - 0.25 * passo);
    }
  }

  function seguirOlhar(registro, alvoDoOlhar) {
    const meio = centro(registro);
    if (!meio) return;
    const dx = alvoDoOlhar.x - meio.x;
    const dy = alvoDoOlhar.y - meio.y;
    const distancia = Math.hypot(dx, dy) || 1;
    const quanto = Math.min(distancia / 260, 1) * AJUSTES.alcanceDoOlhar;
    const alvo = { x: (dx / distancia) * quanto, y: (dy / distancia) * quanto };
    registro.olho.x += (alvo.x - registro.olho.x) * AJUSTES.inerciaDoOlhar;
    registro.olho.y += (alvo.y - registro.olho.y) * AJUSTES.inerciaDoOlhar;
  }

  // --- o laço ---

  function misturarEstado(passo) {
    const quanto = Math.min(1, AJUSTES.suavidadeDoEstado * passo);
    for (const chave of Object.keys(atual)) atual[chave] += (alvoDoEstado[chave] - atual[chave]) * quanto;
  }

  function respiro() {
    // duas ondas de ritmos diferentes: respiração orgânica, nunca um relógio
    return 0.5 + Math.sin(fase) * 0.38 + Math.sin(fase * 0.37 + 1.3) * 0.12;
  }

  function desenharTudo(passo) {
    misturarEstado(passo);
    fase += (passo / 60) * ((Math.PI * 2) / atual.ritmo);
    pulso *= Math.pow(0.93, passo);
    const r = respiro();
    const agora = performance.now();
    const alvoDoOlhar = paraOndeOlhar(agora);
    atualizarPiscada(agora, passo);
    document.documentElement.style.setProperty("--respiro", r.toFixed(3));
    for (const registro of nucleos) {
      if (!registro.svg.isConnected) {
        nucleos.delete(registro);
        continue;
      }
      registro.giro += atual.giro * passo;
      seguirOlhar(registro, alvoDoOlhar);
      desenharNucleo(registro, r);
    }
    if (ceu) {
      if (quadro++ % 2 === 0) desenharNevoa(r); // a névoa muda devagar: meio ritmo basta
      desenharFagulhas(passo);
    }
  }

  function laco(agora) {
    if (document.hidden) {
      ultimo = 0;
      return;
    }
    const calma = reduzido.matches ? AJUSTES.calmaReduzida : 1; // movimento reduzido: tudo mais lento, nunca congelado
    const passo = (ultimo ? Math.min((agora - ultimo) / (1000 / 60), 4) : 1) * calma; // 1 = um quadro a 60 por segundo
    ultimo = agora;
    desenharTudo(passo);
    requestAnimationFrame(laco);
  }

  function ligar() {
    prepararCeu();
    const olharPara = (evento) => {
      Object.assign(ponteiro, { x: evento.clientX, y: evento.clientY });
      ultimoMovimento = performance.now();
    };
    addEventListener("pointermove", olharPara, { passive: true });
    addEventListener("pointerdown", olharPara, { passive: true });
    document.addEventListener("visibilitychange", () => !document.hidden && requestAnimationFrame(laco));
    reduzido.addEventListener("change", redimensionar); // muda a quantidade de fagulhas
    requestAnimationFrame(laco);
  }

  return { criar, aquietar, definirPrincipal, estado, pulsar, lembrar, ecoar, ligar, CORES };
})();
