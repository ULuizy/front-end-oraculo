<script setup>
// As contagens são lidas só aqui, quando alguém abre o início.
import { ref } from "vue";
import { falar } from "./estado.js";
import MenuDasSecoes from "./MenuDasSecoes.vue";

const totais = ref({});
const erro = ref("");
falar("/totais").then((lidos) => (totais.value = lidos)).catch((falha) => (erro.value = falha.message));
</script>

<template>
  <h1>Administração do site</h1>
  <p v-if="erro" class="dj-erro" role="alert">{{ erro }}</p>
  <MenuDasSecoes class="dj-inicio" :totais="totais" />
</template>
