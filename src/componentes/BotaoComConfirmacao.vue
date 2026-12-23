<script setup>
// Um botão que pede um segundo clique antes de fazer.
import { onBeforeUnmount, ref } from "vue";
import Icone from "./Icone.vue";

defineProps({ icone: { type: String, required: true }, disabled: Boolean });
const emitir = defineEmits(["confirmado"]);

const ESPERA_DA_CONFIRMACAO = 4000; // ms
const confirmando = ref(false);
let relogio;
onBeforeUnmount(() => clearTimeout(relogio));

function clicar() {
  clearTimeout(relogio);
  confirmando.value = !confirmando.value;
  if (confirmando.value) relogio = setTimeout(() => (confirmando.value = false), ESPERA_DA_CONFIRMACAO);
  else emitir("confirmado");
}
</script>

<template>
  <button type="button" class="botao-vidro pequeno com-confirmacao" :class="{ confirmando }" :disabled="disabled" @click="clicar">
    <Icone :nome="icone" /><template v-if="confirmando">Clique de novo para confirmar</template><slot v-else />
  </button>
</template>
