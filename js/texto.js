"use strict";

// Markdown simples (títulos, listas, tabelas, código, negrito) virando nós do DOM.
// Usado nas respostas e no painel. Nunca usa innerHTML.

const LISTA = /^\s*[-*•]\s+/;
const NUMERADA = /^\s*\d+[.)]\s+/;
const TITULO = /^(#{1,4})\s+(.*)$/;
const DIVISORIA = /^\s*([-*_])(\s*\1){2,}\s*$/;
const FILEIRA = /^\s*\|.*\|\s*$/;
const SEPARADOR = /^\s*\|?\s*:?-{3,}/;
const COMENTARIO = /<!--[\s\S]*?-->/g;

const celulas = (linha) => linha.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const ehTabela = (linha, seguinte = "") => FILEIRA.test(linha) && SEPARADOR.test(seguinte);
const ehEspecial = (linha, seguinte) =>
  /^```/.test(linha) || TITULO.test(linha) || DIVISORIA.test(linha) || LISTA.test(linha) || NUMERADA.test(linha) || ehTabela(linha, seguinte);

function emLinha(texto, destino) {
  for (const pedaco of texto.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*)/)) {
    if (!pedaco) continue;
    if (pedaco.startsWith("**") && pedaco.endsWith("**") && pedaco.length > 4) destino.append(criar("strong", "", pedaco.slice(2, -2)));
    else if (pedaco.startsWith("`") && pedaco.endsWith("`") && pedaco.length > 2) destino.append(criar("code", "", pedaco.slice(1, -1)));
    else if (pedaco.startsWith("*") && pedaco.endsWith("*") && pedaco.length > 2) destino.append(criar("em", "", pedaco.slice(1, -1)));
    else destino.append(pedaco);
  }
  return destino;
}

// cada bloco recebe as linhas e a posição, desenha em "raiz" e devolve a próxima posição

function blocoDeCodigo(linhas, i, raiz) {
  const codigo = [];
  for (i++; i < linhas.length && !/^```/.test(linhas[i]); i++) codigo.push(linhas[i]);
  const bloco = criar("pre");
  bloco.append(criar("code", "", codigo.join("\n")));
  raiz.append(bloco);
  return i + 1;
}

function blocoDeTabela(linhas, i, raiz) {
  const elemento = criar("table");
  const cabeca = elemento.createTHead().insertRow();
  for (const celula of celulas(linhas[i])) cabeca.append(emLinha(celula, criar("th")));
  const corpo = elemento.createTBody();
  for (i += 2; i < linhas.length && FILEIRA.test(linhas[i]); i++) {
    const fileira = corpo.insertRow();
    for (const celula of celulas(linhas[i])) fileira.append(emLinha(celula, criar("td")));
  }
  const moldura = criar("div", "tabela");
  moldura.append(elemento);
  raiz.append(moldura);
  return i;
}

function blocoDeLista(linhas, i, raiz) {
  const padrao = LISTA.test(linhas[i]) ? LISTA : NUMERADA;
  const elemento = criar(padrao === LISTA ? "ul" : "ol");
  for (; i < linhas.length && padrao.test(linhas[i]); i++) elemento.append(emLinha(linhas[i].replace(padrao, ""), criar("li")));
  raiz.append(elemento);
  return i;
}

function blocoDeTitulo(linhas, i, raiz) {
  const [, marcas, texto] = TITULO.exec(linhas[i]);
  raiz.append(emLinha(texto, criar(marcas.length <= 2 ? "h3" : "h4")));
  return i + 1;
}

function blocoDeParagrafo(linhas, i, raiz) {
  const elemento = criar("p");
  for (let primeira = true; i < linhas.length && linhas[i].trim() && !ehEspecial(linhas[i], linhas[i + 1]); i++, primeira = false) {
    if (!primeira) elemento.append(criar("br"));
    emLinha(linhas[i], elemento);
  }
  raiz.append(elemento);
  return i;
}

function formatar(texto) {
  const raiz = document.createDocumentFragment();
  const linhas = texto.replace(/\r/g, "").replace(COMENTARIO, "").split("\n");
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i];
    if (!linha.trim()) i++;
    else if (/^```/.test(linha)) i = blocoDeCodigo(linhas, i, raiz);
    else if (ehTabela(linha, linhas[i + 1])) i = blocoDeTabela(linhas, i, raiz);
    else if (DIVISORIA.test(linha)) {
      raiz.append(criar("hr"));
      i++;
    } else if (TITULO.test(linha)) i = blocoDeTitulo(linhas, i, raiz);
    else if (LISTA.test(linha) || NUMERADA.test(linha)) i = blocoDeLista(linhas, i, raiz);
    else i = blocoDeParagrafo(linhas, i, raiz);
  }
  return raiz;
}

/**
 * Divide um texto em seções pelos títulos (# até ###), para o painel.
 * Divisórias e comentários não contam como conteúdo; o título principal (#) sem texto some,
 * porque o painel já tem o próprio título.
 */
function secoes(texto) {
  const encontradas = [];
  let atual = { titulo: "", nivel: 0, linhas: [] };
  for (const linha of texto.replace(/\r/g, "").replace(COMENTARIO, "").split("\n")) {
    const achado = /^(#{1,3})\s+(.*)$/.exec(linha);
    if (achado) {
      encontradas.push(atual);
      atual = { titulo: achado[2].trim(), nivel: achado[1].length, linhas: [] };
    } else if (!DIVISORIA.test(linha)) {
      atual.linhas.push(linha);
    }
  }
  encontradas.push(atual);
  return encontradas
    .map(({ titulo, nivel, linhas }) => ({ titulo, nivel, corpo: linhas.join("\n").trim() }))
    .filter(({ titulo, nivel, corpo }) => corpo || (titulo && nivel > 1));
}
