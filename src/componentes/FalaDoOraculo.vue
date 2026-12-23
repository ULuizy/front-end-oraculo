<script setup>
// Uma resposta: a íris, de onde veio, o que está fazendo, avisos, texto, detalhes e memória.
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { lembrar } from "../alma/alma.js";
import { quieto } from "../estado/conversa.js";
import Icone from "./Icone.vue";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import TextoRico from "./TextoRico.js";

const props = defineProps({ fala: { type: Object, required: true }, ultima: Boolean });

const notasDaMemoria = useTemplateRef("notasDaMemoria");
watch(() => props.fala.memoria.length, () => lembrar(notasDaMemoria.value.at(-1)), { flush: "post" });

const agora = ref(Date.now());
const relogio = setInterval(() => props.fala.etapa && (agora.value = Date.now()), 1000);
onBeforeUnmount(() => clearInterval(relogio));

const estado = computed(() => {
  const { titulo, desde } = props.fala.etapa;
  if (quieto.value) return "Pensando…"; // no modo quieto, nada de etapas técnicas nem tempo
  const passados = Math.round((agora.value - desde) / 1000);
  return passados > 0 ? `${titulo}… ${passados} s` : `${titulo}…`;
});

const segundos = (de, ate) => `${((ate - de) / 1000).toFixed(1)} s`;
const etapas = computed(() => {
  const feitas = props.fala.etapas;
  if (!feitas.length) return [];
  return [
    ...feitas.map(({ titulo, desde, ate }) => [titulo, segundos(desde, ate)]),
    ["Total", segundos(feitas[0].desde, feitas.at(-1).ate)],
  ];
});
const temDetalhes = computed(() => !props.fala.escrevendo && !quieto.value && (props.fala.etapas.length || props.fala.consultas.length));
</script>

<template>
  <li class="oraculo" :class="{ escrevendo: fala.escrevendo }">
    <NucleoDaAlma :principal="ultima" :parado="!ultima" />
    <div class="corpo-da-fala">
      <p v-if="fala.selos.length" class="origens">
        <span v-for="selo in fala.selos" :key="selo.rotulo" class="origem" :class="selo.tipo"><Icone :nome="selo.icone" />{{ selo.rotulo }}</span>
      </p>
      <p v-if="fala.etapa" class="estado">{{ estado }}</p>
      <p v-for="(nota, i) in fala.notas" :key="i" class="nota" :class="nota.tipo">{{ nota.texto }}</p>
      <TextoRico v-if="fala.texto" class="fala" :texto="fala.texto" />
      <details v-if="temDetalhes" class="detalhes">
        <summary>ver detalhes</summary>
        <ul v-if="etapas.length" class="etapas">
          <li v-for="([titulo, tempo], i) in etapas" :key="i"><span>{{ titulo }}</span><span>{{ tempo }}</span></li>
        </ul>
        <pre v-for="(sql, i) in fala.consultas" :key="i">{{ sql }}</pre>
      </details>
      <p v-for="(texto, i) in fala.memoria" :key="i" ref="notasDaMemoria" class="nota memoria">{{ texto }}</p>
    </div>
  </li>
</template>
