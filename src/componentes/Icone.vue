<script setup>
// Um desenho do icones.svg, na cor do texto em volta.
import icones from "../icones.svg?url";

defineProps({ nome: { type: String, required: true } });
</script>

<template>
  <svg aria-hidden="true"><use :href="`${icones}#${nome}`" /></svg>
</template>
