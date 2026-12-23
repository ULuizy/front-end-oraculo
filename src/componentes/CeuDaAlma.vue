<script setup>
// O fundo do chat (uma imagem parada), a tela dos efeitos e as cores da íris.
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { ligar } from "../alma/alma.js";

const ceu = useTemplateRef("ceu");
const efeitos = useTemplateRef("efeitos");
let desligar;

onMounted(() => (desligar = ligar(ceu.value, efeitos.value)));
onBeforeUnmount(() => desligar());
</script>

<template>
  <canvas ref="ceu" class="ceu" aria-hidden="true"></canvas>
  <div class="vinheta" aria-hidden="true"></div>
  <canvas ref="efeitos" class="ceu efeitos" aria-hidden="true"></canvas>
  <svg class="definicoes" width="0" height="0" aria-hidden="true" focusable="false">
    <radialGradient id="g-halo">
      <stop offset="0" class="c-alma" stop-opacity=".55" />
      <stop offset=".45" class="c-violeta" stop-opacity=".18" />
      <stop offset="1" class="c-violeta" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="g-iris" cx=".42" cy=".38" r=".7">
      <stop offset="0" class="c-claro" />
      <stop offset=".35" class="c-alma" />
      <stop offset=".78" class="c-violeta" />
      <stop offset="1" class="c-indigo" />
    </radialGradient>
    <radialGradient id="g-sombra">
      <stop offset=".72" stop-opacity="0" />
      <stop offset="1" stop-opacity=".45" />
    </radialGradient>
  </svg>
</template>
