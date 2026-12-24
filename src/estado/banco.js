// O banco de dados da empresa: a conexão de hoje e o formulário para conectar outro. A senha só existe
// no formulário, até conectar: o servidor nunca a devolve.

import { reactive } from "vue";
import { consultar, empresa } from "./empresa.js";
import { avisar } from "./recado.js";

const EM_BRANCO = { tipo: "postgresql", host: "", porta: 5432, banco: "", usuario: "", senha: "", certificado: "" };

export const banco = reactive({
  dados: null, // { conexao, tipos }: a resposta de /api/empresa/banco
  editando: false,
  campos: { ...EM_BRANCO },
  schemas: null, // [{ nome, tabelas }] depois de um teste que deu certo
  escolhidos: [],
  ocupado: false,
  ip: null, // { ip, fixo }
});

export const tipoDe = (tipo) => banco.dados.tipos.find((item) => item.tipo === tipo);

async function pedir(caminho, corpo) {
  banco.ocupado = true;
  const resposta = await consultar(`/banco${caminho}`, corpo);
  banco.ocupado = false;
  return resposta;
}

function receber({ conexao, tipos }) {
  Object.assign(banco, { dados: { conexao, tipos }, editando: !conexao, campos: { ...EM_BRANCO }, schemas: null, escolhidos: [] });
  empresa.dados.conectada = Boolean(conexao);
  empresa.estrutura = null; // as tabelas podem ser outras
}

export async function carregarBanco() {
  const dados = await pedir("");
  if (dados) receber(dados);
}

/** O formulário em branco, para o tipo escolhido. */
export function comecar(tipo) {
  Object.assign(banco, { campos: { ...EM_BRANCO, tipo, porta: tipoDe(tipo).porta }, schemas: null, escolhidos: [] });
}

/** Abre o formulário com o que já se sabe da conexão de hoje, menos a senha. */
export function editar() {
  const { tipo, host, porta, banco: nome, usuario, schemas } = banco.dados.conexao;
  Object.assign(banco, { editando: true, campos: { ...EM_BRANCO, tipo, host, porta, banco: nome, usuario }, schemas: null, escolhidos: [...schemas] });
}
export const desistir = () => receber(banco.dados);

export async function testar() {
  const resposta = await pedir("/testar", banco.campos);
  if (!resposta) return;
  const nomes = resposta.schemas.map(({ nome }) => nome);
  const jaEscolhidos = banco.escolhidos.filter((nome) => nomes.includes(nome));
  banco.escolhidos = jaEscolhidos.length ? jaEscolhidos : nomes.length === 1 ? nomes : nomes.filter((nome) => nome === banco.campos.banco);
  banco.schemas = resposta.schemas;
}

export async function conectar() {
  const resposta = await pedir("/conectar", { ...banco.campos, schemas: banco.escolhidos });
  if (!resposta) return;
  receber(resposta);
  empresa.dados = (await consultar("")) ?? empresa.dados;
  avisar(resposta.acessos_recomecaram && empresa.dados.pessoas.length > 1
    ? "Banco conectado. Como é outro banco, diga de novo o que cada funcionário vê." : "Banco conectado.");
}

export async function desconectar() {
  const resposta = await pedir("/desconectar", {});
  if (!resposta) return;
  receber(resposta);
  avisar("Banco desconectado. A senha guardada foi apagada.");
}

export async function verIp() {
  banco.ip = (await pedir("/ip")) ?? banco.ip;
}
