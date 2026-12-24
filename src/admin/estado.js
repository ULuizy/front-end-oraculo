// A administração (/admin): login próprio, separado do chat. O servidor confere em toda rota; a tela só mostra.

import { reactive } from "vue";
import { pedir } from "../api.js";

export const admin = reactive({
  conferido: false, // o servidor já disse se há administrador dentro?
  eu: null, // { email }
  aviso: "", // aparece na tela de entrada
  secoes: [], // o que existe para administrar: vem junto com quem entrou
  mensagem: null, // { texto, segredo }: a faixa verde, como a do Django
});

export const secaoDe = (nome) => admin.secoes.find((secao) => secao.nome === nome);

/** Um pedido da administração: sem corpo, só lê. Se a sessão acabou, volta para a entrada. */
export async function falar(caminho, corpo) {
  try {
    return await pedir(`/admin${caminho}`, corpo);
  } catch (erro) {
    if (erro.status === 401) Object.assign(admin, { eu: null, aviso: "Sua sessão acabou. Entre de novo." });
    throw erro;
  }
}

function receber(dados) {
  if (dados) Object.assign(admin, { eu: { email: dados.email }, secoes: dados.secoes });
  admin.conferido = true;
}

/** O endereço de um registro no servidor: /contas/ana%40x.com */
export const caminhoDe = (secao, id) => `/${secao}/${encodeURIComponent(id)}`;

/** E o da página dele na tela. */
export const enderecoDe = (secao, id) => `/admin${caminhoDe(secao, id)}`;

/** Apaga de verdade, um ou vários. Devolve a frase para anunciar. */
export async function apagar(secao, ids, confirmacao) {
  const { apagados } = await falar(`/${secao}/apagar`, { ids, confirmacao });
  return `Pronto. Apagados: ${apagados} de ${ids.length}.`;
}

export async function conferir() {
  try {
    receber(await pedir("/admin/eu"));
  } catch (erro) {
    Object.assign(admin, { eu: null, conferido: true, aviso: erro.message });
  }
}

export async function entrar(nome, senha) {
  receber(await pedir("/admin/entrar", { nome, senha }));
  admin.aviso = "";
}

export async function sair() {
  await pedir("/admin/sair", {}).catch(() => {}); // sem servidor, a sessão some da tela do mesmo jeito
  Object.assign(admin, { eu: null, mensagem: null, aviso: "" });
}

/** Some ao mudar de página: quem navega e avisa, navega primeiro. */
export function anunciar(texto, segredo = "") {
  admin.mensagem = { texto, segredo };
}
