<script setup>
import { recado } from "./estado/recado.js";
</script>

<template>
  <RouterView />
  <p v-if="recado" class="recado vidro" role="status">{{ recado }}</p>
</template>
