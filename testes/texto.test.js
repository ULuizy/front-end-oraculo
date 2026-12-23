// O texto que vem do modelo e a leitura dos eventos. Para rodar: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { eventos } from "../src/api.js";
import { formatar, secoes } from "../src/texto.js";

/** Os nós do Vue como texto simples, fácil de comparar: p(oi strong(mundo)). */
function resumo(no) {
  if (Array.isArray(no)) return no.map(resumo).join("");
  if (typeof no === "string") return no;
  if (typeof no.type === "symbol") return resumo(no.children);
  return `${no.type}(${no.children ? resumo(no.children) : ""})`;
}
const desenhar = (texto) => resumo(formatar(texto));

test("negrito, itálico e código dentro da linha", () => {
  assert.equal(desenhar("oi **a** *b* `c`"), "p(oi strong(a) em(b) code(c))");
});

test("blocos: título, listas, divisória e quebra de linha", () => {
  assert.equal(desenhar("# T\n- a\n- b\n\n1. c\n---\nx\ny"), "h3(T)ul(li(a)li(b))ol(li(c))hr()p(xbr()y)");
});

test("tabela", () => {
  assert.equal(desenhar("| a | b |\n|---|---|\n| 1 | 2 |\nfim"),
    "div(table(thead(tr(th(a)th(b)))tbody(tr(td(1)td(2)))))p(fim)");
});

test("bloco de código que ainda não terminou de chegar", () => {
  assert.equal(desenhar("```sql\nSELECT **1**"), "pre(code(SELECT **1**))");
});

test("HTML do modelo continua sendo texto", () => {
  assert.equal(desenhar("<img src=x onerror=alert(1)>"), "p(<img src=x onerror=alert(1)>)");
});

test("todo começo de resposta pode ser desenhado", () => {
  const texto = "## T\n\n| a |\n|---|\n| **1** |\n\n- *x\n```\nc\n```\n**";
  for (let i = 0; i <= texto.length; i++) assert.doesNotThrow(() => formatar(texto.slice(0, i)));
});

test("seções: tira comentário e o título principal vazio, guarda a seção vazia", () => {
  assert.deepEqual(secoes("# Alma\n\n## Quem\nEu. <!-- nota -->\n\n## Nada\n"), [
    { titulo: "Quem", nivel: 2, corpo: "Eu." },
    { titulo: "Nada", nivel: 2, corpo: "" },
  ]);
});

test("eventos partidos no meio, até de uma letra acentuada", async () => {
  delete ReadableStream.prototype[Symbol.asyncIterator]; // como no Safari de iPhones mais antigos
  const bytes = new TextEncoder().encode('{"tipo":"texto","texto":"São"}\n{"tipo":"fim","texto":""}\n');
  const corpo = new ReadableStream({
    start(controle) {
      for (const byte of bytes) controle.enqueue(new Uint8Array([byte]));
      controle.close();
    },
  });
  const recebidos = [];
  for await (const evento of eventos({ body: corpo })) recebidos.push(evento);
  assert.deepEqual(recebidos, [{ tipo: "texto", texto: "São" }, { tipo: "fim", texto: "" }]);
});
