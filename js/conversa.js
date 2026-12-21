"use strict";

// A conversa: respostas que chegam aos pedaços, a caixa de pergunta e os comandos com "/".

const rolagem = $("#rolagem");
const conversa = $("#conversa");
const inicio = $("#inicio");
const caixa = $("#caixa");
const campo = $("#campo");
const botaoDeEnviar = $("#enviar");
const menu = $("#menu-de-comandos");

const SEM_BANCO = "Respondendo sem consultar o banco";
const PESQUISOU = "Pesquisei na internet por:";

let pedidoAtual = null; // permite parar a resposta que está chegando
let quieto = localStorage.getItem("oraculo-quieto") === "1";

// ---------- rolagem ----------

const noFim = () => rolagem.scrollHeight - rolagem.scrollTop - rolagem.clientHeight < 90;

/** Só acompanha o fim se a pessoa já estava lá; quem subiu para ler não é puxado. */
function acompanhando(mudar) {
  const estava = noFim();
  mudar();
  if (estava) rolagem.scrollTop = rolagem.scrollHeight;
}

rolagem.addEventListener("scroll", () => ($("#ao-fim").hidden = noFim()), { passive: true });
$("#ao-fim").addEventListener("click", () => rolagem.scrollTo({ top: rolagem.scrollHeight }));

// ---------- falas ----------

function falaDaPessoa(texto) {
  const item = criar("li", "pessoa");
  item.append(criar("div", "balao vidro", texto));
  conversa.append(item);
}

/** Etapas e SQL de uma resposta, guardados para o "ver detalhes". */
function registroTecnico() {
  const etapas = []; // [titulo, inicio, fim]
  const consultas = [];
  const comeco = Date.now();
  const segundos = (de, ate) => `${((ate - de) / 1000).toFixed(1)} s`;

  function linha(titulo, tempo) {
    const item = criar("li");
    item.append(criar("span", "", titulo), criar("span", "", tempo));
    return item;
  }

  return {
    etapa(titulo) {
      this.fecharEtapa();
      etapas.push([titulo, Date.now(), 0]);
    },
    fecharEtapa() {
      const aberta = etapas.at(-1);
      if (aberta && !aberta[2]) aberta[2] = Date.now();
    },
    consulta: (sql) => consultas.push(sql),
    /** O <details> com tudo, ou null se não houve nada técnico. */
    detalhes() {
      this.fecharEtapa();
      if (!etapas.length && !consultas.length) return null;
      const elemento = criar("details", "detalhes");
      elemento.append(criar("summary", "", "ver detalhes"));
      if (etapas.length) {
        const lista = criar("ul", "etapas");
        for (const [titulo, de, ate] of etapas) lista.append(linha(titulo, segundos(de, ate)));
        lista.append(linha("Total", segundos(comeco, Date.now())));
        elemento.append(lista);
      }
      consultas.forEach((sql) => elemento.append(criar("pre", "", sql)));
      return elemento;
    },
  };
}

/** Uma fala do Oráculo: núcleo, selo de origem, estado, texto, notas e detalhes. */
function novaResposta() {
  const anterior = conversa.querySelector(".oraculo:last-of-type .nucleo");
  if (anterior) Alma.aquietar(anterior); // as falas antigas ficam paradas
  const item = criar("li", "oraculo");
  const lugar = criar("div", "lugar-da-alma");
  const nucleo = Alma.criar("pequeno");
  lugar.append(nucleo);
  const corpo = criar("div", "corpo-da-fala");
  const estado = criar("p", "estado");
  const fala = criar("div", "fala rico cru");
  corpo.append(estado, fala);
  item.append(lugar, corpo);
  inicio.hidden = true;
  acompanhando(() => conversa.append(item));
  Alma.definirPrincipal(nucleo);

  const tecnico = registroTecnico();
  let texto = "";
  let relogio = null;
  let temSelo = false;

  function pararRelogio() {
    clearInterval(relogio);
    estado.hidden = true;
  }

  function selo(tipo, rotulo, nomeDoIcone) {
    if (temSelo) return;
    temSelo = true;
    const elemento = criar("span", `origem ${tipo}`);
    elemento.append(icone(nomeDoIcone), rotulo);
    corpo.prepend(elemento);
  }

  function nota(tipo, conteudo) {
    // o que vem sobre a memória fica depois da resposta; o resto, antes dela
    const elemento = criar("p", `nota ${tipo}`, conteudo);
    acompanhando(() => corpo.insertBefore(elemento, tipo === "memoria" ? null : fala));
    return elemento;
  }

  return {
    /** "doServidor = false" é o "Pensando" da própria tela: não entra nos detalhes. */
    pensar(titulo, doServidor = true) {
      if (doServidor) tecnico.etapa(titulo);
      Alma.estado("pensando");
      clearInterval(relogio);
      estado.hidden = false;
      const desde = Date.now();
      const mostrar = () => {
        const passados = Math.round((Date.now() - desde) / 1000);
        // no modo quieto, nada de etapas técnicas nem tempo: só que ele está pensando
        estado.textContent = quieto ? "Pensando…" : passados ? `${titulo}… ${passados} s` : `${titulo}…`;
      };
      acompanhando(mostrar);
      relogio = setInterval(mostrar, 1000);
    },
    escrever(pedaco) {
      pararRelogio();
      Alma.estado("respondendo");
      Alma.pulsar();
      item.classList.add("escrevendo");
      texto += pedaco;
      acompanhando(() => fala.append(pedaco));
    },
    consulta(sql) {
      tecnico.consulta(sql);
      selo("", "Consultou o banco", "banco");
    },
    aviso(conteudo) {
      if (conteudo.startsWith(SEM_BANCO)) { // vira o selo âmbar, sempre visível
        selo("sem-banco", SEM_BANCO, "sem-banco");
        Alma.estado("atencao");
        const motivo = conteudo.slice(SEM_BANCO.length).replace(/^[\s:.,-]+/, "");
        if (motivo) nota("aviso", motivo.charAt(0).toUpperCase() + motivo.slice(1));
      } else if (conteudo.startsWith(PESQUISOU)) { // o que foi buscado aparece sempre
        selo("internet", "Pesquisou na internet", "mundo");
        nota("internet", conteudo);
      } else {
        nota("aviso", conteudo);
      }
    },
    memoria(conteudo) {
      Alma.lembrar(nota("memoria", conteudo));
      atualizarPainelSeAberto(); // a memória mudou: o painel mostra na hora
    },
    erro(conteudo) {
      nota("erro", conteudo);
      Alma.estado("atencao");
    },
    terminar() {
      pararRelogio();
      item.classList.remove("escrevendo");
      if (texto && fala.classList.contains("cru")) {
        fala.classList.remove("cru");
        fala.replaceChildren(formatar(texto));
      }
      const detalhes = tecnico.detalhes();
      if (detalhes) corpo.insertBefore(detalhes, corpo.querySelector(".nota.memoria"));
      // o âmbar da atenção fica um pouco, para ser notado, e depois a alma descansa
      setTimeout(() => !pedidoAtual && Alma.estado("repouso"), document.body.dataset.alma === "atencao" ? 2600 : 0);
    },
  };
}

function falaDoOraculo(texto) {
  const resposta = novaResposta();
  resposta.escrever(texto);
  resposta.terminar(); // já chega pronta, sem cursor
}

// ---------- perguntar ----------

function ocupado(sim) {
  caixa.classList.toggle("respondendo", sim);
  botaoDeEnviar.setAttribute("aria-label", sim ? "Parar resposta" : "Enviar");
}

/** As linhas JSON que o servidor manda enquanto responde. */
async function* eventos(resposta) {
  const leitor = resposta.body.getReader();
  const decodificador = new TextDecoder();
  let resto = "";
  for (;;) {
    const { value, done } = await leitor.read();
    if (done) return;
    resto += decodificador.decode(value, { stream: true });
    const linhas = resto.split("\n");
    resto = linhas.pop();
    for (const linha of linhas) yield JSON.parse(linha);
  }
}

async function perguntar(pergunta) {
  const controle = new AbortController();
  pedidoAtual = controle;
  ocupado(true);
  falaDaPessoa(pergunta);
  const resposta = novaResposta();
  rolagem.scrollTop = rolagem.scrollHeight;
  resposta.pensar("Pensando", false);

  let terminou = false;
  const terminar = () => {
    if (pedidoAtual === controle) {
      pedidoAtual = null;
      ocupado(false);
    }
    if (!terminou) resposta.terminar();
    terminou = true;
  };
  const tratar = {
    etapa: (texto) => resposta.pensar(texto),
    sql: (texto) => resposta.consulta(texto),
    texto: (texto) => resposta.escrever(texto),
    aviso: (texto) => resposta.aviso(texto),
    memoria: (texto) => resposta.memoria(texto), // pode chegar depois do "fim"
    erro: (texto) => {
      resposta.erro(texto);
      terminar();
    },
    fim: terminar,
  };

  try {
    const retorno = await chamar("/api/perguntar", { pergunta }, controle.signal);
    if (retorno.status === 401) return mostrarEntrada(SESSAO_ACABOU);
    if (!retorno.ok) throw new Error((await retorno.json()).erro);
    for await (const { tipo, texto } of eventos(retorno)) tratar[tipo]?.(texto);
    if (!terminou) resposta.erro("A conexão caiu antes do fim da resposta.");
  } catch {
    if (controle.signal.aborted) resposta.aviso("Resposta interrompida.");
    else if (!terminou) resposta.erro("Não consegui falar com o Oráculo. Tente de novo.");
  } finally {
    terminar();
  }
}

// ---------- modo quieto ----------

function aplicarQuieto() {
  document.body.classList.toggle("quieto", quieto);
  $("#aviso-quieto").hidden = !quieto;
}

function alternarQuieto() {
  quieto = !quieto;
  localStorage.setItem("oraculo-quieto", quieto ? "1" : "0");
  aplicarQuieto();
  avisar(quieto ? "Modo quieto ligado: escondo etapas, tempos e detalhes técnicos." : "Modo quieto desligado.");
}

// ---------- comandos com "/" ----------
// os que têm "acao" a tela resolve sozinha; os outros vão ao servidor como texto

const COMANDOS = [
  { nome: "/web", descricao: "pesquisar na internet", completar: "/web " },
  { nome: "/usuario", descricao: "mudar nome, e-mail ou senha de uma conta", completar: "/usuario " },
  { nome: "/alma", descricao: "abrir a alma do Oráculo", acao: () => abrirPainel("alma") },
  { nome: "/memoria", descricao: "abrir a memória", acao: () => abrirPainel("memoria") },
  { nome: "/quieto", descricao: "esconder ou mostrar etapas e detalhes técnicos", acao: alternarQuieto },
];
let opcoes = [];
let escolhida = 0;

function fecharMenu() {
  menu.hidden = true;
  campo.setAttribute("aria-expanded", "false");
  campo.removeAttribute("aria-activedescendant");
}

function opcaoDoMenu(comando, posicao) {
  const item = criar("li");
  item.id = `comando-${posicao}`;
  item.setAttribute("role", "option");
  item.setAttribute("aria-selected", String(posicao === escolhida));
  item.append(criar("b", "", comando.nome), criar("span", "", comando.descricao));
  item.addEventListener("pointerdown", (evento) => {
    evento.preventDefault(); // o campo não perde o foco
    usarComando(comando);
  });
  return item;
}

function atualizarMenu() {
  const texto = campo.value.toLowerCase();
  opcoes = texto.startsWith("/") && !/\s/.test(texto) ? COMANDOS.filter((c) => c.nome.startsWith(texto)) : [];
  if (!opcoes.length) return fecharMenu();
  escolhida = Math.min(escolhida, opcoes.length - 1);
  menu.replaceChildren(...opcoes.map(opcaoDoMenu));
  menu.hidden = false;
  campo.setAttribute("aria-expanded", "true");
  campo.setAttribute("aria-activedescendant", `comando-${escolhida}`);
}

function usarComando(comando) {
  fecharMenu();
  campo.value = comando.acao ? "" : comando.completar;
  ajustarCampo();
  if (comando.acao) comando.acao();
  else campo.focus();
}

/** Comandos que a própria tela resolve, sem ir ao servidor. */
function comandoDaTela(texto) {
  const comando = COMANDOS.find((c) => c.acao && c.nome === texto.toLowerCase());
  comando?.acao();
  return Boolean(comando);
}

function navegarNoMenu(evento) {
  if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
    escolhida = (escolhida + (evento.key === "ArrowDown" ? 1 : -1) + opcoes.length) % opcoes.length;
    atualizarMenu();
  } else if (evento.key === "Enter" || evento.key === "Tab") usarComando(opcoes[escolhida]);
  else if (evento.key === "Escape") fecharMenu();
  else return false;
  evento.preventDefault();
  return true;
}

// ---------- caixa de pergunta ----------

function ajustarCampo() {
  campo.style.height = "auto";
  campo.style.height = `${campo.scrollHeight}px`;
}

function ondaDeEnvio() {
  caixa.classList.remove("onda");
  void caixa.offsetWidth; // recomeça a animação
  caixa.classList.add("onda");
  Alma.ecoar(caixa, Alma.CORES.ciano, 14); // a luz vai da caixa até a alma
}

caixa.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (pedidoAtual) return pedidoAtual.abort(); // o botão vira "parar"
  const pergunta = campo.value.trim();
  if (!pergunta) return;
  campo.value = "";
  ajustarCampo();
  fecharMenu();
  if (comandoDaTela(pergunta)) return;
  ondaDeEnvio();
  perguntar(pergunta);
});
caixa.addEventListener("animationend", () => caixa.classList.remove("onda"));

let silencio = null;
campo.addEventListener("input", () => {
  ajustarCampo();
  atualizarMenu();
  if (pedidoAtual) return;
  Alma.estado(campo.value.trim() ? "ouvindo" : "repouso"); // a alma presta atenção em quem digita
  clearTimeout(silencio);
  silencio = setTimeout(() => !pedidoAtual && Alma.estado("repouso"), 2500);
});

campo.addEventListener("keydown", (evento) => {
  if (!menu.hidden && navegarNoMenu(evento)) return;
  // no celular, Enter quebra a linha; o envio é pelo botão
  if (evento.key !== "Enter" || evento.shiftKey || evento.isComposing) return;
  if (!matchMedia("(pointer: fine)").matches) return;
  evento.preventDefault();
  if (!pedidoAtual) caixa.requestSubmit();
});
campo.addEventListener("blur", fecharMenu);

$("#sugestoes").addEventListener("click", (evento) => {
  const sugestao = evento.target.closest("button");
  if (sugestao && !pedidoAtual) perguntar(sugestao.textContent);
});
