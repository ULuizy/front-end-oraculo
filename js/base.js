"use strict";

// Utilidades usadas por todos os arquivos da tela.
// Regra de segurança: todo texto entra por textContent ou por nós criados um a um;
// nada vindo do modelo, do banco ou dos arquivos é interpretado como HTML.

const SEM_CONEXAO = "Não consegui falar com o Oráculo. Ele está ligado?";
const SESSAO_ACABOU = "Sua sessão acabou. Entre de novo.";

const $ = (seletor) => document.querySelector(seletor);

function criar(tag, classe = "", texto = "") {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

/** Um ícone do <svg class="definicoes"> do index.html. */
function icone(nome) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const uso = document.createElementNS("http://www.w3.org/2000/svg", "use");
  uso.setAttribute("href", `#i-${nome}`);
  svg.setAttribute("aria-hidden", "true");
  svg.append(uso);
  return svg;
}

function botao(classe, rotulo, aoClicar, nomeDoIcone = "") {
  const elemento = criar("button", classe);
  elemento.type = "button";
  if (nomeDoIcone) {
    elemento.append(icone(nomeDoIcone));
    elemento.setAttribute("aria-label", rotulo);
    elemento.title = rotulo;
  } else {
    elemento.textContent = rotulo;
  }
  elemento.addEventListener("click", aoClicar);
  return elemento;
}

/** GET sem corpo; POST com JSON quando há corpo. */
function chamar(caminho, corpo, sinal) {
  if (corpo === undefined) return fetch(caminho);
  return fetch(caminho, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    signal: sinal,
  });
}

/** Mensagem curta no rodapé, que some sozinha. */
function avisar(texto) {
  const recado = $("#recado");
  recado.textContent = texto;
  recado.hidden = false;
  clearTimeout(avisar.relogio);
  avisar.relogio = setTimeout(() => (recado.hidden = true), 2600);
}
