<script setup>
// A barra fina da esquerda: os lugares do Oráculo e a conta. No celular vira gaveta.
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { alternarPainel, painel } from "../estado/painel.js";
import { sair } from "../estado/sessao.js";
import { inicial } from "../formatos.js";
import Icone from "./Icone.vue";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import "../estilos/trilho.css";

defineProps({ conta: { type: Object, required: true } });
const emitir = defineEmits(["trocarSenha"]);
const aberto = defineModel("aberto", { type: Boolean });

const LUGARES = [["alma", "Alma"], ["memoria", "Memória"]];
const menuAberto = ref(false);
const trilho = useTemplateRef("trilho");
const menu = useTemplateRef("menu");
const avatar = useTemplateRef("avatar");

const focarPrimeiro = (lugar) => nextTick(() => lugar.value.querySelector("button").focus());
watch(aberto, (abriu) => abriu && focarPrimeiro(trilho));
watch(menuAberto, (abriu) => abriu && focarPrimeiro(menu));

/** Qualquer escolha no menu fecha o menu (e a gaveta, no celular). */
function escolher(acao) {
  menuAberto.value = aberto.value = false;
  acao();
}

function aoApertarEsc() {
  if (!menuAberto.value) {
    aberto.value = false;
    return;
  }
  menuAberto.value = false;
  avatar.value.focus();
}

function aoClicarFora({ target }) {
  if (!target.closest(".trilho-conta")) menuAberto.value = false;
}
onMounted(() => document.addEventListener("pointerdown", aoClicarFora));
onBeforeUnmount(() => document.removeEventListener("pointerdown", aoClicarFora));
</script>

<template>
  <nav id="trilho" ref="trilho" class="trilho" aria-label="Navegação" @keydown.esc="aoApertarEsc">
    <NucleoDaAlma class="trilho-alma brilhante" parado />
    <div class="trilho-lugares">
      <button v-for="[aba, rotulo] in LUGARES" :key="aba" type="button" class="trilho-botao" :aria-label="rotulo" :data-rotulo="rotulo" :aria-pressed="painel.aberto && painel.aba === aba" @click="alternarPainel(aba)">
        <Icone :nome="aba" /><span>{{ rotulo }}</span>
      </button>
    </div>
    <div class="trilho-conta">
      <!-- só aparecem para quem pode; o servidor confere de novo -->
      <RouterLink v-if="conta.gestor" to="/empresa" class="trilho-botao" aria-label="Empresa" data-rotulo="Empresa"><Icone nome="contas" /><span>Empresa</span></RouterLink>
      <RouterLink v-if="conta.administrador" to="/admin" class="trilho-botao" aria-label="Administração" data-rotulo="Administração"><Icone nome="admin" /><span>Administração</span></RouterLink>
      <button ref="avatar" type="button" class="avatar" aria-haspopup="menu" :aria-expanded="menuAberto" aria-label="Sua conta" :title="conta.nome" @click="menuAberto = !menuAberto">{{ inicial(conta.nome) }}</button>
      <div v-if="menuAberto" ref="menu" class="menu-da-conta vidro" role="menu">
        <p class="menu-da-conta-nome"><span>{{ conta.nome }}</span><small>sua conta</small></p>
        <button type="button" role="menuitem" @click="escolher(() => emitir('trocarSenha'))"><Icone nome="chave" />Trocar senha</button>
        <button type="button" role="menuitem" class="sair" @click="escolher(sair)"><Icone nome="sair" />Sair</button>
      </div>
    </div>
  </nav>
  <div v-if="aberto" class="fundo-do-trilho" @click="aberto = false"></div>
</template>
