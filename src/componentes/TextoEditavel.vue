<script setup>
// A alma ou as anotações: fragmentos ligados por uma veia de luz e, para o administrador, o editor.
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import { secoes } from "../texto.js";
import Icone from "./Icone.vue";
import TextoRico from "./TextoRico.js";

const props = defineProps({
  texto: { type: String, required: true },
  nome: { type: String, required: true },
  editavel: Boolean,
  salvar: { type: Function, required: true }, // devolve true se deu certo
});

const editando = ref(false);
const rascunho = ref("");
const editor = useTemplateRef("editor");
const fragmentos = computed(() => secoes(props.texto));

async function alternar() {
  editando.value = !editando.value;
  rascunho.value = props.texto;
  await nextTick();
  editor.value?.focus();
}

async function guardar() {
  if (await props.salvar(rascunho.value)) editando.value = false;
}
watch(() => props.editavel, () => (editando.value = false));
</script>

<template>
  <div class="parte-topo">
    <slot />
    <button v-if="editavel" type="button" class="botao-vidro pequeno" :aria-pressed="editando" @click="alternar"><Icone nome="editar" />{{ editando ? "Cancelar" : "Editar" }}</button>
  </div>
  <slot name="intro" />
  <div v-show="!editando" class="veia">
    <article v-for="({ titulo, corpo }, i) in fragmentos" :key="i" class="fragmento" :style="{ '--i': i }">
      <h4 v-if="titulo">{{ titulo }}</h4>
      <TextoRico v-if="corpo" :texto="corpo" />
      <p v-else class="fragmento-vazio">Nada anotado ainda.</p>
    </article>
  </div>
  <form v-if="editando" class="edicao" @submit.prevent="guardar">
    <textarea ref="editor" v-model="rascunho" class="editor" rows="16" maxlength="4000" :aria-label="`Texto: ${nome}`"></textarea>
    <button type="submit" class="botao-principal pequeno">Salvar {{ nome }}</button>
  </form>
</template>
