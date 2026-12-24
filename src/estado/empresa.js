// A página Empresa: as contas da empresa de quem entrou e o que cada pessoa vê. A empresa nunca vai no
// pedido, e o servidor confere em toda rota se quem pede é a conta Empresa (o "gestor", no código).

import { computed, reactive } from "vue";
import { pedir } from "../api.js";
import { avisar } from "./recado.js";
import { sessaoAcabou } from "./sessao.js";

export const empresa = reactive({
  dados: null, // a resposta de /api/empresa
  recusa: null, // por que não abriu
  aberta: "", // e-mail da pessoa na ficha
  erro: "",
  estrutura: null, // { tabela: [colunas] }, só quando os filtros de alguém aparecem
});

export const pessoaAberta = computed(() => empresa.dados?.pessoas.find(({ usuario }) => usuario === empresa.aberta));
export const ehGestor = ({ papeis }) => papeis.includes("empresa");

export const TODAS = "*"; // no lugar da tabela: toda tabela que tiver a coluna
export const lugarNovo = (tabela = TODAS) => ({ tabela, coluna: "" });
export const filtroNovo = () => ({ nome: "", valores: "", lugares: [lugarNovo()] });

/** Os filtros como o formulário edita (um valor por linha) e como o servidor recebe. */
export const paraEditar = (filtros) => filtros.map(({ nome, valores, regras }) => ({
  nome, valores: valores.join("\n"), lugares: Object.entries(regras).map(([tabela, coluna]) => ({ tabela, coluna: coluna ?? "" })),
}));
export const paraEnviar = (filtros) => filtros.map(({ nome, valores, lugares }) => ({
  nome, valores: valores.split("\n"), regras: Object.fromEntries(lugares.filter(({ tabela }) => tabela).map(({ tabela, coluna }) => [tabela, coluna || null])),
}));

/** Roda uma ação; o erro aparece na tela. Devolve o resultado, ou null se falhou. */
export async function tentar(acao) {
  empresa.erro = "";
  try {
    return await acao();
  } catch (erro) {
    if (sessaoAcabou(erro) || erro.status === 403) empresa.recusa = erro;
    empresa.erro = erro.message;
    return null;
  }
}

export async function carregar() {
  Object.assign(empresa, { dados: null, recusa: null, aberta: "", erro: "", estrutura: null });
  try {
    empresa.dados = await pedir("/empresa");
  } catch (erro) {
    sessaoAcabou(erro); // "Ir para o chat" mostra a entrada
    empresa.recusa = erro;
  }
}

/** Sem corpo, só lê. */
export const consultar = (caminho, corpo) => tentar(() => pedir(`/empresa${caminho}`, corpo));

/** Muda algo e troca os dados da página pelos novos. */
export async function mudar(caminho, corpo, mensagem) {
  const dados = await consultar(caminho, corpo);
  if (!dados) return false;
  empresa.dados = dados;
  avisar(mensagem);
  return true;
}

export async function mudarEmail(valor) {
  const usuario = empresa.aberta;
  if (await mudar("/mudar", { usuario, campo: "email", valor }, "E-mail trocado.")) empresa.aberta = valor.trim().toLowerCase();
}

export const gerarSenha = async () => (await consultar("/senha", { usuario: empresa.aberta }))?.senha_nova;

export async function apagarPessoa(confirmacao) {
  const usuario = empresa.aberta;
  if (await mudar("/apagar", { usuario, confirmacao }, `A conta ${usuario} foi apagada.`)) fecharPessoa();
}

export function abrirPessoa(usuario) {
  Object.assign(empresa, { aberta: usuario, erro: "" });
}
export const fecharPessoa = () => abrirPessoa("");
