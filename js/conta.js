"use strict";

// Entrar, criar conta, trocar senha e sair. No fim, o começo de tudo: liga a alma e
// pergunta ao servidor se já há sessão. (Carregado por último: usa os outros arquivos.)

const entrada = $("#entrada");
const chat = $("#chat");
const formularioDeEntrada = $("#formulario-de-entrada");
const formularioDeSenha = $("#formulario-de-senha");
const dialogoDeSenha = $("#troca-de-senha");

let criandoConta = false;

/** Põe um núcleo vivo no lugar (uma vez só) e o devolve. */
function colocarAlma(lugar) {
  if (!lugar.firstChild) lugar.append(Alma.criar());
  return lugar.firstChild;
}

/** Alterna a tela de entrada entre "Entrar" e "Criar conta". */
function modoDeConta(criarConta) {
  criandoConta = criarConta;
  const extras = $("#campos-de-conta");
  extras.hidden = extras.disabled = !criarConta; // desativado não é validado nem enviado
  $("#senha").autocomplete = criarConta ? "new-password" : "current-password";
  formularioDeEntrada.querySelector('[type="submit"]').textContent = criarConta ? "Criar conta" : "Entrar";
  $("#alternar").textContent = criarConta ? "Já tenho conta" : "Criar conta";
  $("#erro-de-entrada").textContent = "";
}

function mostrarEntrada(mensagem = "") {
  pedidoAtual?.abort();
  dialogoDeSenha.close();
  fecharPainel();
  fecharMenuDaConta();
  fecharTrilho();
  chat.hidden = true;
  entrada.hidden = false;
  Alma.definirPrincipal(colocarAlma($("#alma-da-entrada")));
  Alma.estado("repouso");
  $("#erro-de-entrada").textContent = mensagem;
  $("#nome").focus();
}

function mostrarChat({ nome, saudacao, administrador }) {
  entrada.hidden = true;
  chat.hidden = false;
  conversa.replaceChildren();
  inicio.hidden = false;
  $("#saudacao").textContent = saudacao;
  mostrarConta(nome);
  $("#abrir-admin").hidden = !administrador;
  colocarAlma($("#alma-do-trilho"));
  Alma.definirPrincipal(colocarAlma($("#alma-do-inicio")));
  Alma.estado("repouso");
  campo.focus();
}

/** Envia um formulário de conta, mostrando o erro nele mesmo. */
async function enviarFormulario(formulario, caminho, erro, aoConseguir) {
  const enviar = formulario.querySelector('[type="submit"]');
  erro.textContent = "";
  enviar.disabled = true;
  try {
    const retorno = await chamar(caminho, Object.fromEntries(new FormData(formulario)));
    if (retorno.status === 401 && !chat.hidden) return mostrarEntrada(SESSAO_ACABOU);
    const dados = await retorno.json();
    if (!retorno.ok) erro.textContent = dados.erro;
    else aoConseguir(dados);
  } catch {
    erro.textContent = SEM_CONEXAO;
  } finally {
    enviar.disabled = false;
  }
}

formularioDeEntrada.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const erro = $("#erro-de-entrada");
  if (criandoConta && $("#senha").value !== $("#repetir").value) {
    erro.textContent = "As duas senhas não são iguais.";
    return;
  }
  const caminho = criandoConta ? "/api/cadastrar" : "/api/entrar";
  enviarFormulario(formularioDeEntrada, caminho, erro, (dados) => {
    formularioDeEntrada.reset();
    modoDeConta(false);
    mostrarChat(dados);
  });
});

$("#alternar").addEventListener("click", () => modoDeConta(!criandoConta));

$("#trocar-senha").addEventListener("click", () => {
  formularioDeSenha.reset();
  $("#erro-de-senha").textContent = "";
  dialogoDeSenha.showModal();
});

$("#cancelar-senha").addEventListener("click", () => dialogoDeSenha.close());

formularioDeSenha.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const erro = $("#erro-de-senha");
  if ($("#nova").value !== $("#repetir-nova").value) {
    erro.textContent = "As duas senhas novas não são iguais.";
    return;
  }
  enviarFormulario(formularioDeSenha, "/api/senha", erro, () => {
    dialogoDeSenha.close();
    falaDoOraculo("Pronto, sua senha foi trocada.");
  });
});

$("#sair").addEventListener("click", async () => {
  await chamar("/api/sair", {});
  conversa.replaceChildren();
  mostrarEntrada();
});

// ---------- começo ----------

Alma.ligar();
aplicarQuieto();
chamar("/api/eu")
  .then(async (retorno) => (retorno.ok ? mostrarChat(await retorno.json()) : mostrarEntrada()))
  .catch(() => mostrarEntrada(SEM_CONEXAO));
