// O painel Núcleo: a alma e a memória da empresa (anotações), e o que o Oráculo aprendeu com a pessoa.
// Todos da empresa veem; só o administrador muda. Quem confere a permissão é o servidor.

import { reactive } from "vue";
import { pedir } from "../api.js";
import { quandoSair, sessao, sessaoAcabou } from "./sessao.js";

export const painel = reactive({
  aberto: false,
  aba: "alma", // "alma" ou "memoria"
  dados: null, // a resposta de /api/ia
  erro: "",
});

/** Pede (e talvez muda) algo do núcleo. Devolve true se deu certo; o erro aparece no painel. */
async function falar(caminho, corpo) {
  painel.erro = "";
  try {
    painel.dados = await pedir(`/ia${caminho}`, { usuario: painel.dados?.usuario ?? "", ...corpo });
    return true;
  } catch (erro) {
    if (!sessaoAcabou(erro)) painel.erro = erro.message;
    return false;
  }
}

export const verMemoriaDe = (usuario) => falar("", { usuario });
export const mudarTexto = (nome, texto) => falar("/texto", { nome, texto });
export const mudarMemoria = (mudanca) => falar("/memoria", mudanca);

/** Lê o núcleo da própria conta (também ao entrar, para o painel abrir sem espera). */
export function adiantarPainel() {
  if (painel.dados?.usuario !== sessao.conta?.usuario) painel.dados = null; // era a memória de outra pessoa
  return verMemoriaDe("");
}

export function abrirPainel(aba) {
  if (!painel.aberto) adiantarPainel(); // mostra na hora o que já tem e atualiza por trás
  Object.assign(painel, { aberto: true, aba });
}

export function fecharPainel() {
  painel.aberto = false;
}

/** O botão do trilho abre o painel; clicado de novo na mesma aba, fecha. */
export function alternarPainel(aba) {
  if (painel.aberto && painel.aba === aba) fecharPainel();
  else abrirPainel(aba);
}

export function recarregarPainel() {
  if (painel.aberto) falar("");
}

quandoSair(() => Object.assign(painel, { aberto: false, dados: null, erro: "" }));
