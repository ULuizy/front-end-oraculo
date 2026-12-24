// O token da senha: só quem tem a chave do servidor abre, e dois tokens da mesma senha são diferentes.

import assert from "node:assert/strict";
import { test } from "node:test";
import { corpoSelado, temSegredo } from "../src/selo.js";

test("a senha não aparece no que é enviado", async () => {
  const { subtle } = crypto;
  const servidor = await subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
  const dados = { chave: Buffer.from(await subtle.exportKey("raw", servidor.publicKey)).toString("base64url"), prazo: "123.abc" };
  const corpo = { nome: "ana@x.com", senha: "coração secreto", nova: "" };
  const [um, dois] = [await corpoSelado(corpo, dados), await corpoSelado(corpo, dados)];
  assert.equal(corpo.senha, "coração secreto"); // o formulário não muda
  assert.deepEqual([um.nome, um.nova], ["ana@x.com", ""]);
  assert.ok(!JSON.stringify(um).includes("secreto"));
  assert.notEqual(um.senha, dois.senha);

  const [prazo, conferencia, navegador, iv, cifra] = um.senha.split(".");
  const publica = await subtle.importKey("raw", Buffer.from(navegador, "base64url"), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const base = await subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: publica }, servidor.privateKey, 256), "HKDF", false, ["deriveKey"]);
  const chave = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(), info: Buffer.from("oraculo senha v1") }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const aberta = await subtle.decrypt({ name: "AES-GCM", iv: Buffer.from(iv, "base64url"), additionalData: Buffer.from(`${prazo}.${conferencia}`) }, chave, Buffer.from(cifra, "base64url"));
  assert.equal(new TextDecoder().decode(aberta), "coração secreto");
});

test("só pede a chave quando há segredo", () => {
  assert.ok(temSegredo({ senha: "x" }) && temSegredo({ convite: "x" }));
  assert.ok(!temSegredo({ pergunta: "oi" }) && !temSegredo({ nova: "" }) && !temSegredo(undefined));
});
