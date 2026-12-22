"use strict";

// Tela de administração: contas, memórias e convites do banco do Oráculo.
// O servidor confere em toda rota se quem pede é administrador; a tela só mostra.
// Desativar contas, criar convites e dar papéis ficam só no PC (usuarios.bat).

const estado = {
  dados: null, // a resposta de /api/admin
  filtro: "todas",
  ordem: { campo: "usuario", subindo: true },
  aberta: null, // e-mail da conta na ficha
  ficha: null, // a resposta de /api/admin/conta
  memoria: "ativas",
};
const ficha = $("#ficha");
const DATA = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const SITUACAO_DO_CONVITE = { valido: "Válido", usado: "Usado", vencido: "Vencido" };
const ESPERA_DA_CONFIRMACAO = 4000; // ms para confirmar a senha nova

const quando = (iso) => (iso ? DATA.format(new Date(iso)) : "—");
const inicial = (texto) => (texto.trim()[0] || "?").toUpperCase();
const ehAdministrador = (conta) => conta.papeis.includes("administrador");

// ---------- conversa com o servidor ----------

/** POST para a API; devolve o JSON ou lança o erro já em português. */
async function pedir(caminho, corpo = {}) {
  let resposta;
  try {
    resposta = await chamar(caminho, corpo);
  } catch {
    throw new Error(SEM_CONEXAO);
  }
  const dados = await resposta.json().catch(() => ({}));
  if (resposta.status === 401 || resposta.status === 403) mostrarSemAcesso(resposta.status, dados.erro);
  if (!resposta.ok) throw new Error(dados.erro || "Algo deu errado. Tente de novo.");
  return dados;
}

function mostrarSemAcesso(status, mensagem) {
  $("#admin").hidden = true;
  $("#sem-acesso").hidden = false;
  const titulos = { 401: "Entre primeiro", 403: "Área do administrador" };
  $("#sem-acesso-titulo").textContent = titulos[status] || "Não consegui abrir";
  $("#sem-acesso-texto").textContent = mensagem || "";
}

async function carregar() {
  estado.dados = await pedir("/api/admin");
  $("#admin").hidden = false;
  desenharResumo();
  desenharContas();
  desenharConvites();
  desenharComandos();
}

// ---------- contas ----------

function desenharResumo() {
  const { contas, com_sessao: comSessao } = estado.dados;
  const ativas = contas.filter((conta) => !conta.desativada_em);
  const numeros = [
    ["Contas ativas", ativas.length],
    ["Administradores", ativas.filter(ehAdministrador).length],
    ["Com sessão aberta", comSessao.length],
    ["Lembranças guardadas", ativas.reduce((soma, conta) => soma + conta.memorias, 0)],
  ];
  $("#resumo").replaceChildren(...numeros.map(([rotulo, valor]) => {
    const item = criar("li", "vidro");
    item.append(criar("strong", "", String(valor)), criar("span", "", rotulo));
    return item;
  }));
  $("#menu-contas").textContent = contas.length;
}

function contasVisiveis() {
  const busca = $("#busca").value.trim().toLocaleLowerCase("pt-BR");
  const passaNoFiltro = {
    todas: () => true,
    ativas: (conta) => !conta.desativada_em,
    desativadas: (conta) => Boolean(conta.desativada_em),
    administradores: ehAdministrador,
  }[estado.filtro];
  const { campo, subindo } = estado.ordem;
  return estado.dados.contas
    .filter(passaNoFiltro)
    .filter((conta) => `${conta.usuario} ${conta.nome || ""}`.toLocaleLowerCase("pt-BR").includes(busca))
    .sort((a, b) => {
      const [x, y] = subindo ? [a[campo], b[campo]] : [b[campo], a[campo]];
      return typeof x === "number" ? x - y : String(x || "").localeCompare(String(y || ""), "pt-BR");
    });
}

function selo(texto, tipo = "") {
  return criar("span", `selo ${tipo}`.trim(), texto);
}

function situacao(conta) {
  if (conta.desativada_em) return selo("Desativada", "apagado");
  if (estado.dados.com_sessao.includes(conta.usuario)) return selo("Sessão aberta", "viva");
  return selo("Ativa");
}

function linhaDaConta(conta) {
  const linha = criar("tr");
  linha.classList.toggle("desativada", Boolean(conta.desativada_em));
  linha.classList.toggle("aberta", conta.usuario === estado.aberta);

  const quem = criar("button", "quem");
  quem.type = "button";
  const textos = criar("span", "quem-textos");
  textos.append(criar("strong", "", conta.nome || conta.usuario), criar("span", "", conta.usuario));
  quem.append(criar("span", "avatar-pequeno", inicial(conta.nome || conta.usuario)), textos);

  const papeis = criar("td");
  papeis.append(...(conta.papeis.length ? conta.papeis.map((papel) => selo(papel, "papel")) : [criar("span", "fraco", "—")]));
  const memoria = criar("td", "numero", String(conta.memorias));
  const plural = conta.esquecidas === 1 ? "esquecida" : "esquecidas";
  if (conta.esquecidas) memoria.append(criar("small", "fraco", ` +${conta.esquecidas} ${plural}`));
  const celulaDeQuem = criar("td");
  celulaDeQuem.append(quem);
  const celulaDaSituacao = criar("td");
  celulaDaSituacao.append(situacao(conta));

  linha.append(celulaDeQuem, papeis, memoria, criar("td", "fraco", quando(conta.criada_em)), celulaDaSituacao);
  linha.addEventListener("click", () => abrirFicha(conta.usuario)); // o botão (teclado) também chega aqui
  return linha;
}

function desenharContas() {
  const contas = contasVisiveis();
  $("#linhas").replaceChildren(...contas.map(linhaDaConta));
  $("#nenhuma").hidden = contas.length > 0;
  document.querySelectorAll("[data-ordem]").forEach((botaoDeOrdem) => {
    const ativo = botaoDeOrdem.dataset.ordem === estado.ordem.campo;
    const sentido = estado.ordem.subindo ? "ascending" : "descending";
    botaoDeOrdem.closest("th").setAttribute("aria-sort", ativo ? sentido : "none");
  });
}

// ---------- convites e comandos ----------

function desenharConvites() {
  const { convites } = estado.dados;
  $("#menu-convites").textContent = convites.filter((convite) => convite.situacao === "valido").length || "";
  $("#sem-convites").hidden = convites.length > 0;
  $("#linhas-de-convites").replaceChildren(...convites.map((convite) => {
    const linha = criar("tr");
    const celula = criar("td");
    const tipo = { valido: "viva", vencido: "apagado" }[convite.situacao] || "";
    celula.append(selo(SITUACAO_DO_CONVITE[convite.situacao], tipo));
    linha.append(celula, criar("td", "fraco", quando(convite.expira_em)),
      criar("td", "", convite.usado_por || "—"), criar("td", "fraco", quando(convite.usado_em)));
    return linha;
  }));
}

async function copiar(texto, rotulo) {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(`${rotulo} copiado.`);
  } catch {
    avisar("Não consegui copiar. Selecione e copie à mão.");
  }
}

function desenharComandos() {
  $("#comandos-do-pc").replaceChildren(...estado.dados.so_no_pc.map(({ acao, comando }) => {
    const item = criar("li", "vidro");
    item.append(criar("span", "", acao), criar("code", "", comando),
      botao("botao-vidro redondo pequeno", "Copiar comando", () => copiar(comando, "Comando"), "copiar"));
    return item;
  }));
}

// ---------- ficha de uma conta ----------

function contaAberta() {
  return estado.dados.contas.find((conta) => conta.usuario === estado.aberta);
}

async function abrirFicha(usuario) {
  estado.aberta = usuario;
  estado.memoria = "ativas";
  $("#senha-gerada").hidden = true;
  $("#ficha-erro").textContent = "";
  document.body.classList.add("ficha-aberta");
  ficha.inert = false;
  $("#fundo-da-ficha").hidden = false;
  desenharContas();
  desenharFicha(); // já mostra o que a lista sabe; a memória chega em seguida
  await atualizarFicha();
  $("#fechar-ficha").focus();
}

function fecharFicha() {
  document.body.classList.remove("ficha-aberta");
  ficha.inert = true;
  $("#fundo-da-ficha").hidden = true;
  estado.aberta = estado.ficha = null;
  $("#senha-nova").textContent = ""; // a senha gerada não fica na página
  desenharContas();
}

async function atualizarFicha() {
  try {
    estado.ficha = await pedir("/api/admin/conta", { usuario: estado.aberta });
    desenharFicha();
  } catch (erro) {
    $("#ficha-erro").textContent = erro.message;
  }
}

function detalhe(lista, termo, valor) {
  lista.append(criar("dt", "", termo), criar("dd", "", valor));
}

function desenharFicha() {
  const conta = contaAberta();
  if (!conta) return;
  const desativada = Boolean(conta.desativada_em);
  $("#ficha-avatar").textContent = inicial(conta.nome || conta.usuario);
  $("#ficha-nome").textContent = conta.nome || "Sem nome de exibição";
  $("#ficha-email").textContent = conta.usuario;
  $("#ficha-selos").replaceChildren(situacao(conta), ...conta.papeis.map((papel) => selo(papel, "papel")),
    ...(conta.usuario === estado.dados.eu ? [selo("Você")] : []));
  $("#ficha-desativada").hidden = !desativada;
  ficha.classList.toggle("so-leitura", desativada);
  for (const elemento of ficha.querySelectorAll(".bloco:not(.perigo) form :is(input, select, button), #gerar-senha")) {
    elemento.disabled = desativada;
  }
  $("#campo-nome").value = conta.nome || "";
  $("#campo-email").value = conta.usuario;
  const propria = conta.usuario === estado.dados.eu;
  $("#gerar-senha").disabled = desativada || propria;
  $("#senha-dica").textContent = propria
    ? "A sua senha você troca no chat, no menu da sua conta (ela pede a senha atual)."
    : "Gera uma senha aleatória e mostra uma vez. A atual deixa de valer.";

  const detalhes = $("#ficha-detalhes");
  detalhes.replaceChildren();
  detalhe(detalhes, "Criada em", quando(conta.criada_em));
  if (desativada) detalhe(detalhes, "Desativada em", quando(conta.desativada_em));
  detalhe(detalhes, "Usuário do Windows", conta.windows || "não vinculado");

  desenharPapeis();
  desenharMemoria();
  desenharPerigo(conta, propria);
}

// ---------- apagar a conta ----------

/** Diz por que não dá para apagar, ou o que vai sumir; o botão só libera com o e-mail certo. */
function desenharPerigo(conta, propria) {
  const motivo = propria
    ? "A sua própria conta não pode ser apagada."
    : conta.papeis.length
      ? `Esta conta é ${conta.papeis.join(", ")}. Tire o papel no PC antes (aba Só no PC).`
      : "";
  $("#perigo-texto").textContent = motivo ||
    "Apaga a conta, a memória (também as esquecidas) e o histórico de papéis. Não tem volta: " +
    "nem você nem o Oráculo conseguem recuperar depois.";
  $("#form-apagar").hidden = Boolean(motivo);
  $("#confirmar-apagar").value = "";
  $("#botao-apagar").disabled = true;
}

async function apagarConta(evento) {
  evento.preventDefault();
  const usuario = estado.aberta;
  $("#ficha-erro").textContent = "";
  try {
    await pedir("/api/admin/apagar", { usuario, confirmacao: $("#confirmar-apagar").value });
  } catch (erro) {
    $("#ficha-erro").textContent = erro.message;
    return;
  }
  fecharFicha();
  await recarregarLista();
  avisar(`A conta ${usuario} foi apagada.`);
}

function desenharPapeis() {
  const papeis = estado.ficha?.papeis || [];
  const lista = $("#ficha-papeis");
  if (!papeis.length) {
    lista.replaceChildren(criar("li", "fraco", "Nenhum papel. Pessoa comum: conversa e muda só a própria conta."));
    return;
  }
  lista.replaceChildren(...papeis.map((papel) => {
    const item = criar("li");
    item.classList.toggle("revogado", Boolean(papel.revogado_em));
    const datas = papel.revogado_em
      ? `de ${quando(papel.concedido_em)} até ${quando(papel.revogado_em)}`
      : `desde ${quando(papel.concedido_em)}`;
    item.append(selo(papel.papel, papel.revogado_em ? "apagado" : "papel"), criar("span", "fraco", datas));
    return item;
  }));
}

// ---------- memória ----------

function lembrancas() {
  const todas = estado.ficha?.memoria || [];
  return {
    ativas: todas.filter((item) => !item.esquecida_em),
    esquecidas: todas.filter((item) => item.esquecida_em),
  };
}

/** Devolve true se deu certo; o erro aparece na ficha. */
async function mudarMemoria(corpo) {
  $("#ficha-erro").textContent = "";
  try {
    const { mudancas } = await pedir("/api/ia/memoria", { usuario: estado.aberta, ...corpo });
    avisar(mudancas.join(" · ") || "Feito.");
    await Promise.all([atualizarFicha(), recarregarLista()]);
    return true;
  } catch (erro) {
    $("#ficha-erro").textContent = erro.message;
    return false;
  }
}

function itemDeMemoria(item, editavel) {
  const linha = criar("li", `lembranca ${item.tipo}`);
  const texto = criar("input", "lembranca-texto");
  texto.value = item.texto;
  texto.maxLength = 150;
  texto.readOnly = !editavel;
  texto.setAttribute("aria-label", `${item.tipo === "fato" ? "Fato" : "Jeito"}: ${item.texto}`);
  const datas = item.esquecida_em
    ? `guardada ${quando(item.criada_em)} · esquecida ${quando(item.esquecida_em)}`
    : `${item.tipo} · guardada ${quando(item.criada_em)}`;
  const corpo = criar("div", "lembranca-corpo");
  corpo.append(texto, criar("small", "fraco", datas));
  linha.append(criar("span", "semente", ""), corpo);
  if (!editavel) return linha;

  const salvar = () => {
    const novo = texto.value.trim();
    if (novo && novo !== item.texto) mudarMemoria({ acao: "trocar", id: item.id, texto: novo });
  };
  texto.addEventListener("input", () => linha.classList.toggle("mudou", texto.value.trim() !== item.texto));
  texto.addEventListener("keydown", (evento) => evento.key === "Enter" && salvar());
  linha.append(
    botao("botao-icone guardar", "Salvar a troca", salvar, "confirmar"),
    botao("botao-icone", "Esquecer", () => mudarMemoria({ acao: "esquecer", id: item.id }), "esquecer"),
  );
  return linha;
}

function desenharMemoria() {
  const grupos = lembrancas();
  const editavel = estado.memoria === "ativas" && !contaAberta()?.desativada_em;
  $("#conta-ativas").textContent = grupos.ativas.length;
  $("#conta-esquecidas").textContent = grupos.esquecidas.length;
  document.querySelectorAll("[data-memoria]").forEach((aba) =>
    aba.setAttribute("aria-pressed", String(aba.dataset.memoria === estado.memoria)));
  const itens = grupos[estado.memoria];
  const lista = $("#ficha-memoria");
  if (!estado.ficha) {
    lista.replaceChildren(criar("li", "fraco carregando", "Carregando…"));
  } else if (!itens.length) {
    const vazio = estado.memoria === "ativas" ? "Nada guardado ainda." : "Nada foi esquecido.";
    lista.replaceChildren(criar("li", "fraco", vazio));
  } else {
    lista.replaceChildren(...itens.map((item) => itemDeMemoria(item, editavel)));
  }
  $("#form-lembranca").hidden = !editavel;
}

// ---------- mudar dados da conta ----------

async function mudarConta(campo, valor = "") {
  $("#ficha-erro").textContent = "";
  const resposta = await pedir("/api/admin/mudar", { usuario: estado.aberta, campo, valor });
  estado.aberta = resposta.usuario; // o e-mail pode ter mudado
  estado.ficha = resposta;
  await recarregarLista();
  return resposta;
}

async function recarregarLista() {
  estado.dados = await pedir("/api/admin");
  desenharResumo();
  desenharContas();
  desenharConvites();
  desenharFicha();
}

function aoEnviar(seletor, campo, mensagem) {
  $(seletor).addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const entrada = evento.currentTarget.querySelector("input");
    try {
      await mudarConta(campo, entrada.value);
      avisar(mensagem);
    } catch (erro) {
      $("#ficha-erro").textContent = erro.message;
    }
  });
}

/** O botão pede um segundo clique antes de gerar: a senha atual da pessoa deixa de valer. */
function gerarSenha() {
  const botaoDeSenha = $("#gerar-senha");
  const rotulo = botaoDeSenha.querySelector("span");
  if (!botaoDeSenha.classList.contains("confirmando")) {
    botaoDeSenha.classList.add("confirmando");
    rotulo.textContent = "Clique de novo para confirmar";
    gerarSenha.relogio = setTimeout(() => {
      botaoDeSenha.classList.remove("confirmando");
      rotulo.textContent = "Gerar senha nova";
    }, ESPERA_DA_CONFIRMACAO);
    return;
  }
  clearTimeout(gerarSenha.relogio);
  botaoDeSenha.classList.remove("confirmando");
  rotulo.textContent = "Gerar senha nova";
  mudarConta("senha")
    .then(({ senha_nova: senha }) => {
      $("#senha-nova").textContent = senha;
      $("#senha-gerada").hidden = false;
    })
    .catch((erro) => ($("#ficha-erro").textContent = erro.message));
}

// ---------- ligações ----------

document.querySelectorAll("[data-vista]").forEach((botaoDeVista) =>
  botaoDeVista.addEventListener("click", () => {
    document.querySelectorAll("[data-vista]").forEach((outro) =>
      outro.setAttribute("aria-pressed", String(outro === botaoDeVista)));
    document.querySelectorAll(".vista").forEach((vista) =>
      (vista.hidden = vista.id !== `vista-${botaoDeVista.dataset.vista}`));
  }));

document.querySelectorAll("[data-filtro]").forEach((botaoDeFiltro) =>
  botaoDeFiltro.addEventListener("click", () => {
    estado.filtro = botaoDeFiltro.dataset.filtro;
    document.querySelectorAll("[data-filtro]").forEach((outro) =>
      outro.setAttribute("aria-pressed", String(outro === botaoDeFiltro)));
    desenharContas();
  }));

document.querySelectorAll("[data-ordem]").forEach((botaoDeOrdem) =>
  botaoDeOrdem.addEventListener("click", () => {
    const campo = botaoDeOrdem.dataset.ordem;
    const mesmo = estado.ordem.campo === campo;
    estado.ordem = { campo, subindo: mesmo ? !estado.ordem.subindo : campo === "usuario" };
    desenharContas();
  }));

document.querySelectorAll("[data-memoria]").forEach((aba) =>
  aba.addEventListener("click", () => {
    estado.memoria = aba.dataset.memoria;
    desenharMemoria();
  }));

$("#busca").addEventListener("input", desenharContas);
$("#fechar-ficha").addEventListener("click", fecharFicha);
$("#fundo-da-ficha").addEventListener("click", fecharFicha);
document.addEventListener("keydown", (evento) => evento.key === "Escape" && estado.aberta && fecharFicha());
aoEnviar("#form-nome", "nome", "Nome de exibição salvo.");
aoEnviar("#form-email", "email", "E-mail trocado. A memória e os papéis foram junto.");
$("#gerar-senha").addEventListener("click", gerarSenha);
$("#confirmar-apagar").addEventListener("input", (evento) =>
  ($("#botao-apagar").disabled = evento.target.value.trim().toLowerCase() !== estado.aberta));
$("#form-apagar").addEventListener("submit", apagarConta);
$("#copiar-senha").addEventListener("click", () => copiar($("#senha-nova").textContent, "Senha"));
$("#form-lembranca").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const texto = $("#lembranca-texto");
  mudarMemoria({ acao: "incluir", tipo: $("#lembranca-tipo").value, texto: texto.value })
    .then((deuCerto) => deuCerto && (texto.value = ""));
});

carregar().catch((erro) => {
  if ($("#sem-acesso").hidden) mostrarSemAcesso(0, erro.message);
});
