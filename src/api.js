// A conversa com o servidor (FastAPI, em E:\LLM\app\api).

import { corpoSelado, temSegredo } from "./selo.js";

export const SEM_CONEXAO = "Não consegui falar com o Oráculo. Ele está ligado?";
const SEM_CIFRA = "Por segurança, a senha só é enviada por um endereço https. Abra o Oráculo por ele.";

/** A mensagem já vem em português, pronta para mostrar. */
export class ErroDaApi extends Error {
  constructor(mensagem, status = 0) {
    super(mensagem);
    this.status = status; // 0 = nem chegou ao servidor
  }
}

/** GET sem corpo; POST com JSON quando há corpo. Senha sai sempre cifrada. Erro do servidor vira ErroDaApi. */
export async function chamar(caminho, corpo, sinal) {
  if (temSegredo(corpo)) {
    if (!globalThis.crypto?.subtle) throw new ErroDaApi(SEM_CIFRA); // nunca em texto puro
    corpo = await corpoSelado(corpo, await pedir("/chave"));
  }
  const opcoes = corpo && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    signal: sinal,
  };
  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, opcoes);
  } catch (erro) {
    throw sinal?.aborted ? erro : new ErroDaApi(SEM_CONEXAO);
  }
  if (resposta.ok) return resposta;
  const { erro } = await resposta.json().catch(() => ({}));
  throw new ErroDaApi(erro || "Algo deu errado. Tente de novo.", resposta.status);
}

export async function pedir(caminho, corpo) {
  return (await chamar(caminho, corpo)).json();
}

/** As linhas JSON que o servidor manda enquanto responde, uma por evento. */
export async function* eventos(resposta) {
  // com getReader, e não "for await": o Safari de iPhones mais antigos não tem esse recurso
  const leitor = resposta.body.pipeThrough(new TextDecoderStream()).getReader();
  let resto = "";
  for (let parte = await leitor.read(); !parte.done; parte = await leitor.read()) {
    const linhas = (resto + parte.value).split("\n");
    resto = linhas.pop();
    for (const linha of linhas) yield JSON.parse(linha);
  }
}
