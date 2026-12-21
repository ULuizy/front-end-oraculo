"use strict";

// Tela do Oráculo. Todo texto entra por textContent: nada vindo do modelo ou do
// banco e interpretado como HTML.

const $ = (seletor) => document.querySelector(seletor);
const entrada = $("#entrada");
const chat = $("#chat");
const rolagem = $("#rolagem");
const conversa = $("#conversa");
const sugestoes = $("#sugestoes");
const caixa = $("#caixa");
const campo = $("#campo");
const botao = $("#enviar");
const formularioDeEntrada = $("#formulario-de-entrada");
const formularioDeSenha = $("#formulario-de-senha");
const dialogoDeSenha = $("#troca-de-senha");

let pedidoAtual = null; // permite parar a resposta que esta chegando
let criandoConta = false;

function criar(tag, classe, texto = "") {
  const elemento = document.createElement(tag);
  elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

function chamar(caminho, corpo, sinal) {
  if (corpo === undefined) return fetch(caminho);
  return fetch(caminho, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    signal: sinal,
  });
}

// so acompanha o fim se a pessoa ja estava la; quem subiu para ler nao e puxado
function acompanhando(mudar) {
  const noFim = rolagem.scrollHeight - rolagem.scrollTop - rolagem.clientHeight < 80;
  mudar();
  if (noFim) rolagem.scrollTop = rolagem.scrollHeight;
}

/** Uma fala do Oráculo: o olho, o que ele esta fazendo, o texto e as notas. */
function novaResposta() {
  const item = criar("li", "oraculo");
  item.innerHTML = '<svg class="olho" aria-hidden="true"><use href="#olho"/></svg>'; // fixo, sem dados
  const corpo = criar("div", "corpo");
  const fala = criar("p", "fala");
  const estado = criar("p", "estado");
  corpo.append(fala, estado);
  item.append(corpo);
  acompanhando(() => conversa.append(item));

  let relogio = null;
  const parar = () => {
    clearInterval(relogio);
    estado.hidden = true;
    item.classList.remove("pensando", "escrevendo");
  };
  parar();

  return {
    pensar(texto) {
      const inicio = Date.now();
      const mostrar = () => {
        const segundos = Math.round((Date.now() - inicio) / 1000);
        estado.textContent = segundos ? `${texto}… ${segundos} s` : `${texto}…`;
      };
      parar();
      estado.hidden = false;
      item.classList.add("pensando");
      acompanhando(mostrar);
      relogio = setInterval(mostrar, 1000);
    },
    escrever(pedaco) {
      parar();
      item.classList.add("escrevendo"); // cursor piscando ate o "fim"
      acompanhando(() => fala.append(pedaco));
    },
    consulta(sql) {
      const detalhes = criar("details", "consulta");
      detalhes.append(criar("summary", "", "ver a consulta"), criar("pre", "", sql));
      acompanhando(() => corpo.insertBefore(detalhes, fala));
    },
    nota(tipo, texto) {
      // o que vem sobre a memoria fica depois da resposta; o resto, antes dela
      const antesDe = tipo === "aviso" ? fala : null;
      acompanhando(() => corpo.insertBefore(criar("p", `nota ${tipo}`, texto), antesDe));
    },
    parar,
  };
}

function ocupado(sim) {
  caixa.classList.toggle("respondendo", sim);
  botao.setAttribute("aria-label", sim ? "Parar resposta" : "Enviar");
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
  sugestoes.hidden = true;
  conversa.append(criar("li", "pessoa", pergunta));
  const resposta = novaResposta();
  rolagem.scrollTop = rolagem.scrollHeight;
  resposta.pensar("Pensando");

  let terminou = false;
  const terminar = () => {
    terminou = true;
    resposta.parar();
    if (pedidoAtual === controle) {
      pedidoAtual = null;
      ocupado(false);
    }
  };
  const tratar = {
    etapa: (texto) => resposta.pensar(texto),
    sql: (texto) => resposta.consulta(texto),
    texto: (texto) => resposta.escrever(texto),
    aviso: (texto) => resposta.nota("aviso", texto),
    memoria: (texto) => resposta.nota("memoria", texto),
    erro: (texto) => { resposta.nota("erro", texto); terminar(); },
    fim: terminar, // a memoria ainda pode chegar depois
  };

  try {
    const retorno = await chamar("/api/perguntar", { pergunta }, controle.signal);
    if (retorno.status === 401) return mostrarEntrada("Sua sessão acabou. Entre de novo.");
    if (!retorno.ok) throw new Error((await retorno.json()).erro);
    for await (const { tipo, texto } of eventos(retorno)) tratar[tipo]?.(texto);
    if (!terminou) resposta.nota("erro", "A conexão caiu antes do fim da resposta.");
  } catch (erro) {
    if (controle.signal.aborted) resposta.nota("aviso", "Resposta interrompida.");
    else if (!terminou) resposta.nota("erro", "Não consegui falar com o Oráculo. Tente de novo.");
  } finally {
    terminar();
  }
}

function falaDoOraculo(texto) {
  const resposta = novaResposta();
  resposta.escrever(texto);
  resposta.parar(); // ja chega pronta, sem cursor
}

/** Alterna a tela de entrada entre "Entrar" e "Criar conta". */
function modoDeConta(criar) {
  criandoConta = criar;
  const extras = $("#campos-de-conta");
  extras.hidden = extras.disabled = !criar; // desativado nao e validado nem enviado
  $("#senha").autocomplete = criar ? "new-password" : "current-password";
  formularioDeEntrada.querySelector('[type="submit"]').textContent = criar ? "Criar conta" : "Entrar";
  $("#alternar").textContent = criar ? "Já tenho conta" : "Criar conta";
  $("#erro-de-entrada").textContent = "";
}

function mostrarEntrada(mensagem = "") {
  pedidoAtual?.abort();
  dialogoDeSenha.close();
  chat.hidden = true;
  entrada.hidden = false;
  $("#erro-de-entrada").textContent = mensagem;
  $("#nome").focus();
}

function mostrarChat({ saudacao }) {
  entrada.hidden = true;
  chat.hidden = false;
  conversa.replaceChildren();
  falaDoOraculo(saudacao);
  sugestoes.hidden = false;
  campo.focus();
}

function ajustarCampo() {
  campo.style.height = "auto";
  campo.style.height = `${campo.scrollHeight}px`;
}

/** Envia um formulario de conta, mostrando o erro nele mesmo. */
async function enviarFormulario(formulario, caminho, erro, aoConseguir) {
  const enviar = formulario.querySelector('[type="submit"]');
  erro.textContent = "";
  enviar.disabled = true;
  try {
    const retorno = await chamar(caminho, Object.fromEntries(new FormData(formulario)));
    if (retorno.status === 401 && !chat.hidden) return mostrarEntrada("Sua sessão acabou. Entre de novo.");
    const dados = await retorno.json();
    if (!retorno.ok) erro.textContent = dados.erro;
    else aoConseguir(dados);
  } catch {
    erro.textContent = "Não consegui falar com o Oráculo. Ele está ligado?";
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

caixa.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (pedidoAtual) return pedidoAtual.abort(); // o botao vira "parar"
  const pergunta = campo.value.trim();
  if (!pergunta) return;
  campo.value = "";
  ajustarCampo();
  perguntar(pergunta);
});

campo.addEventListener("input", ajustarCampo);
campo.addEventListener("keydown", (evento) => {
  // no celular, Enter quebra a linha; o envio e pelo botao
  if (evento.key !== "Enter" || evento.shiftKey || evento.isComposing) return;
  if (!matchMedia("(pointer: fine)").matches) return;
  evento.preventDefault();
  if (!pedidoAtual) caixa.requestSubmit();
});

sugestoes.addEventListener("click", (evento) => {
  const escolhida = evento.target.closest("button");
  if (escolhida && !pedidoAtual) perguntar(escolhida.textContent);
});

$("#sair").addEventListener("click", async () => {
  await chamar("/api/sair", {});
  conversa.replaceChildren();
  mostrarEntrada();
});

chamar("/api/eu")
  .then(async (retorno) => (retorno.ok ? mostrarChat(await retorno.json()) : mostrarEntrada()))
  .catch(() => mostrarEntrada("Não consegui falar com o Oráculo. Ele está ligado?"));
