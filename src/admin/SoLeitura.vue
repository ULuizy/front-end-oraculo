<script setup>
import { quando } from "../formatos.js";
import { secaoDe } from "./estado.js";
import { usarFormulario } from "./formulario.js";
import { NOTAS } from "./notas.js";

const { secao, estado } = usarFormulario();
const { colunas } = secaoDe(secao);
const mostrar = ({ nome, tipo }) => {
  const valor = estado.registro[nome];
  if (tipo === "data") return valor ? quando(valor) : "-";
  return tipo === "sim_nao" ? (valor ? "Sim" : "Não") : valor ?? "-";
};
</script>

<template>
  <p class="dj-ajuda">{{ NOTAS[secao] }}</p>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
  <fieldset v-if="estado.registro" class="dj-formulario">
    <div v-for="coluna in colunas" :key="coluna.nome" class="dj-linha"><span class="rotulo">{{ coluna.rotulo }}:</span><span>{{ mostrar(coluna) }}</span></div>
  </fieldset>
</template>
