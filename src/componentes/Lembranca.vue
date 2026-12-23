<script setup>
// Um fato ou jeito guardado.
defineProps({
  item: { type: Object, required: true }, // { id, texto }
  tipo: { type: String, required: true }, // "fato" ou "jeito"
});
</script>

<template>
  <li class="lembranca" :class="tipo"><span class="semente"></span><span class="lembranca-corpo">{{ item.texto }}</span></li>
</template>
