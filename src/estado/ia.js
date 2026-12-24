// A IA da empresa: a deste servidor ou a da nuvem. O token só existe no formulário, até escolher o modelo:
// o servidor nunca o devolve.

import { reactive } from "vue";
import { consultar } from "./empresa.js";
import { avisar } from "./recado.js";
import { sessao } from "./sessao.js";

export const ia = reactive({
  dados: null, // { ia, atual, provedores }: a resposta de /api/empresa/ia
  editando: false,
  provedor: "",
  token: "",
  modelos: null, // [{ id, nome }] que o token alcança
  modelo: "",
  ciente: false, // leu que os dados vão para o provedor
  ocupado: false,
});

export const provedorDe = (tipo) => ia.dados.provedores.find((item) => item.tipo === tipo);

async function pedir(caminho, corpo) {
  ia.ocupado = true;
  const resposta = await consultar(`/ia${caminho}`, corpo);
  ia.ocupado = false;
  return resposta;
}

function receber(dados) {
  Object.assign(ia, { dados, editando: false, provedor: "", token: "", modelos: null, modelo: "", ciente: false });
  if (sessao.conta) sessao.conta.ia = dados.ia;
}

export async function carregarIa() {
  const dados = await pedir("");
  if (dados) receber(dados);
}

export function editar() {
  Object.assign(ia, { editando: true, provedor: ia.dados.atual?.provedor ?? ia.dados.provedores[0].tipo });
}
export const desistir = () => receber(ia.dados);

/** Outro provedor ou outro token: a lista de modelos era do anterior. */
export function recomecar() {
  Object.assign(ia, { modelos: null, modelo: "", ciente: false });
}

export async function verModelos() {
  const resposta = await pedir("/modelos", { provedor: ia.provedor, token: ia.token });
  if (!resposta) return;
  const { atual } = ia.dados;
  ia.modelos = resposta.modelos;
  ia.modelo = resposta.modelos.some(({ id }) => id === atual?.modelo) ? atual.modelo : "";
}

export async function escolher() {
  const resposta = await pedir("/escolher", { provedor: ia.provedor, token: ia.token, modelo: ia.modelo });
  if (!resposta) return;
  receber(resposta);
  avisar("Pronto: a sua empresa já usa essa IA. As conversas abertas recomeçam do zero.");
}

export async function desligar() {
  const resposta = await pedir("/desligar", {});
  if (!resposta) return;
  receber(resposta);
  avisar("A empresa voltou para a IA local. O token guardado foi apagado.");
}
