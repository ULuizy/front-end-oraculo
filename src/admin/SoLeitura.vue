<script setup>
import { quando } from "../formatos.js";
import { admin, enderecoDe, secaoDe } from "./estado.js";
import { usarFormulario } from "./formulario.js";
import { NOTAS } from "./notas.js";

const { secao, id, estado } = usarFormulario();
const { colunas } = secaoDe(secao);
const euMesmo = secao === "administradores" && id === admin.eu.email;
const mostrar = ({ nome, tipo }) => {
  const valor = estado.registro[nome];
  if (tipo === "data") return valor ? quando(valor) : "-";
  return tipo === "sim_nao" ? (valor ? "Sim" : "Não") : valor ?? "-";
};
</script>

<template>
  <p class="dj-ajuda">{{ NOTAS[secao] }}</p>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
  <template v-if="estado.registro">
    <fieldset class="dj-formulario">
      <div v-for="coluna in colunas" :key="coluna.nome" class="dj-linha"><span class="rotulo">{{ coluna.rotulo }}:</span><span>{{ mostrar(coluna) }}</span></div>
    </fieldset>
    <div v-if="!euMesmo" class="dj-salvar">
      <RouterLink v-if="secao === 'administradores'" :to="`${enderecoDe(secao, id)}/senha`" class="dj-botao">Mudar a senha</RouterLink>
      <RouterLink :to="`${enderecoDe(secao, id)}/apagar`" class="dj-botao perigo">Apagar</RouterLink>
    </div>
  </template>
</template>
