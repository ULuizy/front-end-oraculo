<script setup>
// O desenho da íris. Quem mexe nela é o alma/nucleo.js.
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue";
import { aquietar, registrar } from "../alma/nucleo.js";
import { vida } from "../alma/vida.js";

const props = defineProps({
  principal: Boolean, // os efeitos saem dele
  parado: Boolean, // só a íris principal se mexe, para não pesar
  detalhado: Boolean, // mais fibras e os cometas, para os grandes
});

const svg = useTemplateRef("svg");
let registro = null;

function polar(raio, angulo) {
  return `${(Math.cos(angulo) * raio).toFixed(2)} ${(Math.sin(angulo) * raio).toFixed(2)}`;
}

/** Fibras curvas e desiguais, como as de um olho de verdade. */
function fibra(i, total) {
  const angulo = (i / total) * Math.PI * 2;
  const variacao = Math.sin(i * 12.9898) * 0.5; // parece sorteado, mas é sempre igual
  return `M${polar(9.4 + (i % 3), angulo)}Q${polar(15, angulo + variacao * 0.22)} ${polar(19 + variacao * 3, angulo + variacao * 0.1)}`;
}
const total = props.detalhado ? 60 : 24;
const fibras = Array.from({ length: total }, (_, i) => fibra(i, total));

function soltar() {
  aquietar(registro);
  if (vida.principal === registro) vida.principal = null;
}

function ligar() {
  if (registro) soltar();
  registro = registrar(svg.value, !props.parado);
  if (props.principal) vida.principal = registro;
}

onMounted(ligar);
watch(() => [props.principal, props.parado], ligar);
onBeforeUnmount(soltar);
</script>

<template>
  <div class="lugar-da-alma" :class="{ principal }">
    <svg ref="svg" class="nucleo" viewBox="-50 -50 100 100" aria-hidden="true">
      <g data-parte="aura"><circle r="49" fill="url(#g-halo)" /></g>
      <g data-parte="anel-de-fora"><circle r="41.5" class="n-anel-fora" /></g>
      <g data-parte="anel-de-dentro"><circle r="34.5" class="n-anel-dentro" /></g>
      <g data-parte="fios" class="n-fios">
        <path d="M-30 -12 A32 32 0 0 1 14 -29" />
        <path d="M27 14 A30 30 0 0 1 -6 30" />
        <path d="M-22 24 A33 33 0 0 1 -32 -4" />
      </g>
      <g v-if="detalhado" data-parte="cometas" class="n-cometas">
        <ellipse rx="46" ry="19" transform="rotate(-28)" pathLength="100" />
        <ellipse rx="48" ry="17" transform="rotate(34)" pathLength="100" />
        <ellipse rx="49" ry="24" transform="rotate(6)" pathLength="100" />
      </g>
      <g data-parte="iris">
        <circle r="26" class="n-brilho" />
        <circle r="22" fill="url(#g-iris)" />
        <g data-parte="fibras" class="n-fibras"><path v-for="(desenho, i) in fibras" :key="i" :d="desenho" /></g>
        <circle r="11" class="n-colarinho" />
        <circle r="22" fill="url(#g-sombra)" />
        <circle r="22" class="n-borda" />
      </g>
      <g data-parte="olhar">
        <circle r="8.2" class="n-pupila" />
        <circle cx="-2.7" cy="-2.9" r="2.1" class="n-reflexo" />
        <circle cx="2.4" cy="2.6" r=".9" class="n-reflexo" />
      </g>
    </svg>
  </div>
</template>
