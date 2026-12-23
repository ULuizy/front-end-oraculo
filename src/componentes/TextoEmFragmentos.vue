<script setup>
// A alma ou as anotações: fragmentos ligados por uma veia de luz.
import { computed } from "vue";
import { secoes } from "../texto.js";
import TextoRico from "./TextoRico.js";

const props = defineProps({ texto: { type: String, required: true } });
const fragmentos = computed(() => secoes(props.texto));
</script>

<template>
  <div class="veia">
    <article v-for="({ titulo, corpo }, i) in fragmentos" :key="i" class="fragmento" :style="{ '--i': i }">
      <h4 v-if="titulo">{{ titulo }}</h4>
      <TextoRico v-if="corpo" :texto="corpo" />
      <p v-else class="fragmento-vazio">Nada anotado ainda.</p>
    </article>
  </div>
</template>
