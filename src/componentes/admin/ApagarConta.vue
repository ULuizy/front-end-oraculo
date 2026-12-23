<script setup>
// Apagar para sempre: o botão só libera com o e-mail da conta digitado. O servidor confere de novo.
import { computed, ref } from "vue";
import { apagarConta } from "../../estado/administracao.js";
import Icone from "../Icone.vue";

const props = defineProps({ conta: { type: Object, required: true }, propria: Boolean });
const confirmacao = ref("");
const confere = computed(() => confirmacao.value.trim().toLowerCase() === props.conta.usuario);
const impedimento = computed(() => {
  if (props.propria) return "A sua própria conta não pode ser apagada.";
  if (props.conta.papeis.length) return `Esta conta é ${props.conta.papeis.join(", ")}. Tire o papel no PC antes (aba Só no PC).`;
  return "";
});
</script>

<template>
  <section class="bloco perigo" aria-labelledby="titulo-do-perigo">
    <h3 id="titulo-do-perigo">Apagar conta</h3>
    <p v-if="impedimento" class="dica">{{ impedimento }}</p>
    <template v-else>
      <p class="dica">Apaga a conta, a memória (também as esquecidas) e o histórico de papéis. Não tem volta: nem você nem o Oráculo conseguem recuperar depois.</p>
      <form class="form-apagar" @submit.prevent="apagarConta(confirmacao)">
        <label for="confirmar-apagar">Digite o e-mail da conta para confirmar</label>
        <input id="confirmar-apagar" v-model="confirmacao" class="campo" autocomplete="off" autocapitalize="none" spellcheck="false">
        <button type="submit" class="botao-perigo" :disabled="!confere"><Icone nome="lixeira" />Apagar para sempre</button>
      </form>
    </template>
  </section>
</template>
