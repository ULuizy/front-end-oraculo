<script setup>
// O rodapé de todo formulário. O botão clicado diz ao formulario.js para onde ir depois.
import { DEPOIS } from "./formulario.js";

defineProps({ ocupado: Boolean, apagar: { type: String, default: "" } }); // apagar: o endereço da confirmação
</script>

<template>
  <div class="dj-salvar">
    <button type="submit" class="dj-botao forte" :value="DEPOIS.lista" :disabled="ocupado">Salvar</button>
    <button type="submit" class="dj-botao" :value="DEPOIS.outro" :disabled="ocupado">Salvar e adicionar outro(a)</button>
    <button type="submit" class="dj-botao" :value="DEPOIS.continuar" :disabled="ocupado">Salvar e continuar editando</button>
    <RouterLink v-if="apagar" :to="apagar" class="dj-botao perigo">Apagar</RouterLink>
  </div>
</template>
