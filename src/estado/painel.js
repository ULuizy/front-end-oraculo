// O painel Núcleo: a alma e a memória da empresa (anotações), e o que o Oráculo aprendeu com a pessoa.
// Só leitura: quem muda é o administrador, em /admin.

import { reactive } from "vue";
import { pedir } from "../api.js";
import { quandoSair, sessaoAcabou } from "./sessao.js";

export const painel = reactive({
  aberto: false,
  aba: "alma", // "alma" ou "memoria"
  dados: null, // a resposta de /api/ia
  erro: "",
  desatualizado: false, // o Oráculo aprendeu algo depois da última leitura
});

/** Lê o núcleo. Só quando a pessoa clica: ao abrir o painel, em "Atualizar" ou em "Tentar de novo". */
export async function lerPainel() {
  Object.assign(painel, { erro: "", desatualizado: false });
  try {
    painel.dados = await pedir("/ia", {});
  } catch (erro) {
    if (!sessaoAcabou(erro)) painel.erro = erro.message;
  }
}

export function abrirPainel(aba) {
  if (!painel.aberto) lerPainel(); // mostra na hora o que já tem e atualiza por trás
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

quandoSair(() => Object.assign(painel, { aberto: false, dados: null, erro: "", desatualizado: false }));
