// A tela de administração: contas, memórias e convites. O servidor confere em toda rota se
// quem pede é administrador; a tela só mostra.

import { computed, reactive } from "vue";
import { pedir } from "../api.js";
import { avisar } from "./recado.js";

export const admin = reactive({
  dados: null, // a resposta de /api/admin
  recusa: null, // por que não abriu: { status, message }
  aberta: "", // e-mail da conta na ficha
  ficha: null, // a resposta de /api/admin/conta
  erro: "", // aparece na ficha
});

export const contaAberta = computed(() => admin.dados?.contas.find((conta) => conta.usuario === admin.aberta));
export const ehAdministrador = (conta) => conta.papeis.includes("administrador");

/** Roda uma ação da ficha; o erro aparece nela. Devolve o resultado, ou null se falhou. */
async function tentar(acao) {
  admin.erro = "";
  try {
    return await acao();
  } catch (erro) {
    if ([401, 403].includes(erro.status)) admin.recusa = erro;
    admin.erro = erro.message;
    return null;
  }
}

async function carregarLista() {
  admin.dados = await pedir("/admin", {});
}

export async function carregar() {
  Object.assign(admin, { dados: null, recusa: null, aberta: "", ficha: null, erro: "" });
  try {
    await carregarLista();
  } catch (erro) {
    admin.recusa = erro;
  }
}

async function carregarFicha() {
  const usuario = admin.aberta;
  const ficha = await pedir("/admin/conta", { usuario });
  if (admin.aberta === usuario) admin.ficha = ficha; // a pessoa pode já ter aberto outra
}

export function abrirFicha(usuario) {
  Object.assign(admin, { aberta: usuario, ficha: null });
  return tentar(carregarFicha);
}

export function fecharFicha() {
  Object.assign(admin, { aberta: "", ficha: null, erro: "" });
}

/** Muda nome, e-mail ou senha. Devolve a ficha nova (com "senha_nova", se for o caso). */
export function mudarConta(campo, valor = "") {
  return tentar(async () => {
    const ficha = await pedir("/admin/mudar", { usuario: admin.aberta, campo, valor });
    const dados = await pedir("/admin", {});
    Object.assign(admin, { dados, aberta: ficha.usuario, ficha }); // tudo junto: o e-mail pode ter mudado
    return ficha;
  });
}

export function mudarMemoria(mudanca) {
  return tentar(async () => {
    const { mudancas } = await pedir("/ia/memoria", { usuario: admin.aberta, ...mudanca });
    avisar(mudancas.join(" · ") || "Feito.");
    await Promise.all([carregarFicha(), carregarLista()]);
    return true;
  });
}

export function apagarConta(confirmacao) {
  return tentar(async () => {
    const { apagada } = await pedir("/admin/apagar", { usuario: admin.aberta, confirmacao });
    fecharFicha();
    await carregarLista();
    avisar(`A conta ${apagada} foi apagada.`);
  });
}
