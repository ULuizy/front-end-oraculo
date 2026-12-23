// Markdown simples (títulos, listas, tabelas, código, negrito) virando nós do Vue.
// Segurança: o texto do modelo, do banco e dos arquivos nunca é interpretado como HTML.

import { h } from "vue";

const LISTA = /^\s*[-*•]\s+/;
const NUMERADA = /^\s*\d+[.)]\s+/;
const TITULO = /^(#{1,4})\s+(.*)$/;
const DIVISORIA = /^\s*([-*_])(\s*\1){2,}\s*$/;
const FILEIRA = /^\s*\|.*\|\s*$/;
const SEPARADOR = /^\s*\|?\s*:?-{3,}/;
const CERCA = /^```/;
const COMENTARIO = /<!--[\s\S]*?-->/g;
const MARCAS = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*)/;

const emLinhas = (texto) => texto.replace(/\r/g, "").replace(COMENTARIO, "").split("\n");
const celulas = (linha) => linha.trim().replace(/^\||\|$/g, "").split("|").map((celula) => celula.trim());

/** Negrito, código e itálico dentro de uma linha. */
function emLinha(texto) {
  return texto.split(MARCAS).filter(Boolean).map((pedaco) => {
    if (!MARCAS.test(pedaco)) return pedaco;
    if (pedaco.startsWith("**")) return h("strong", pedaco.slice(2, -2));
    return h(pedaco.startsWith("`") ? "code" : "em", pedaco.slice(1, -1));
  });
}

/** As linhas seguidas que passam no teste, a partir de i. */
function enquanto(linhas, i, passa) {
  let fim = i;
  while (fim < linhas.length && passa(linhas[fim], linhas[fim + 1])) fim++;
  return linhas.slice(i, fim);
}

// Cada bloco sabe se começa numa linha e devolve [nó, quantas linhas usou].

function codigo(linhas, i) {
  const dentro = enquanto(linhas, i + 1, (linha) => !CERCA.test(linha));
  return [h("pre", h("code", dentro.join("\n"))), dentro.length + 2];
}

function tabela(linhas, i) {
  const corpo = enquanto(linhas, i + 2, (linha) => FILEIRA.test(linha));
  const fileira = (linha, tag) => h("tr", celulas(linha).map((celula) => h(tag, emLinha(celula))));
  const elemento = h("table", [
    h("thead", fileira(linhas[i], "th")),
    h("tbody", corpo.map((linha) => fileira(linha, "td"))),
  ]);
  return [h("div", { class: "tabela" }, elemento), corpo.length + 2];
}

function titulo(linhas, i) {
  const [, marcas, texto] = TITULO.exec(linhas[i]);
  return [h(marcas.length <= 2 ? "h3" : "h4", emLinha(texto)), 1];
}

const lista = (tag, padrao) => (linhas, i) => {
  const itens = enquanto(linhas, i, (linha) => padrao.test(linha));
  return [h(tag, itens.map((item) => h("li", emLinha(item.replace(padrao, ""))))), itens.length];
};

const BLOCOS = [
  [(linha) => CERCA.test(linha), codigo],
  [(linha, seguinte = "") => FILEIRA.test(linha) && SEPARADOR.test(seguinte), tabela],
  [(linha) => DIVISORIA.test(linha), () => [h("hr"), 1]],
  [(linha) => TITULO.test(linha), titulo],
  [(linha) => LISTA.test(linha), lista("ul", LISTA)],
  [(linha) => NUMERADA.test(linha), lista("ol", NUMERADA)],
];
const blocoDe = (linha, seguinte) => BLOCOS.find(([comeca]) => comeca(linha, seguinte))?.[1];

function paragrafo(linhas, i) {
  const usadas = enquanto(linhas, i, (linha, seguinte) => linha.trim() && !blocoDe(linha, seguinte));
  return [h("p", usadas.flatMap((linha, n) => (n ? [h("br"), ...emLinha(linha)] : emLinha(linha)))), usadas.length];
}

/** O texto como uma lista de nós do Vue. */
export function formatar(texto) {
  const linhas = emLinhas(texto);
  const nos = [];
  for (let i = 0; i < linhas.length; ) {
    if (!linhas[i].trim()) {
      i++;
      continue;
    }
    const [no, usadas] = (blocoDe(linhas[i], linhas[i + 1]) ?? paragrafo)(linhas, i);
    nos.push(no);
    i += usadas;
  }
  return nos;
}

/**
 * Divide um texto em seções pelos títulos (# até ###), para o painel.
 * O título principal (#) sem texto some, porque o painel já tem o próprio título.
 */
export function secoes(texto) {
  const encontradas = [{ titulo: "", nivel: 0, linhas: [] }];
  for (const linha of emLinhas(texto)) {
    const achado = /^(#{1,3})\s+(.*)$/.exec(linha);
    if (achado) encontradas.push({ titulo: achado[2].trim(), nivel: achado[1].length, linhas: [] });
    else if (!DIVISORIA.test(linha)) encontradas.at(-1).linhas.push(linha);
  }
  return encontradas
    .map(({ titulo, nivel, linhas }) => ({ titulo, nivel, corpo: linhas.join("\n").trim() }))
    .filter(({ titulo, nivel, corpo }) => corpo || (titulo && nivel > 1));
}
