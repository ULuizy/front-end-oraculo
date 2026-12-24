// Quem está usando a tela.

import { reactive } from "vue";
import { pedir } from "../api.js";
import { mudarDeCena } from "../transicao.js";

export const sessao = reactive({
  conferida: false, // o servidor já disse se há alguém?
  conta: null, // { usuario (e-mail), nome, saudacao, gestor, ia (o modelo que responde), senha_provisoria }
  aviso: "", // aparece na tela de entrada
});
const aoSair = []; // quem guarda algo da pessoa limpa aqui

export const quandoSair = (limpar) => aoSair.push(limpar);

function receber(conta) {
  mudarDeCena(() => Object.assign(sessao, { conta, conferida: true, aviso: "" }));
}

function encerrar(aviso = "") {
  mudarDeCena(() => {
    Object.assign(sessao, { conta: null, conferida: true, aviso });
    aoSair.forEach((limpar) => limpar());
  });
}

export async function conferirSessao() {
  try {
    const conta = await pedir("/eu"); // null = ninguém entrou ainda
    if (conta) receber(conta);
    else encerrar();
  } catch (erro) {
    encerrar(erro.message);
  }
}

export async function entrar(dados) {
  receber(await pedir("/entrar", dados));
}

/** "como": "empresa" (aberto, empresa nova) ou "convite" (entrar numa que já existe). */
export async function cadastrar(como, dados) {
  receber(await pedir(`/cadastrar/${como}`, dados));
}

export async function sair() {
  try {
    await pedir("/sair", {});
    encerrar();
  } catch (erro) {
    encerrar(erro.message);
  }
}

/** Se o erro for de sessão vencida, volta para a entrada. Devolve true se tratou. */
export function sessaoAcabou(erro) {
  if (erro.status !== 401) return false;
  encerrar("Sua sessão acabou. Entre de novo.");
  return true;
}
