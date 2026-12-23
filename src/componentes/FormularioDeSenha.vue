<script setup>
// Trocar a própria senha: a atual e a nova, duas vezes.
import { reactive, ref } from "vue";
import { pedir } from "../api.js";
import { sessao, sessaoAcabou } from "../estado/sessao.js";

defineProps({ rotuloDaAtual: { type: String, default: "Senha atual" } });
const emitir = defineEmits(["trocada"]);
const erro = ref("");
const enviando = ref(false);
const senhas = reactive({ atual: "", nova: "", repetir: "" });

async function salvar() {
  if (senhas.nova !== senhas.repetir) {
    erro.value = "As duas senhas novas não são iguais.";
    return;
  }
  erro.value = "";
  enviando.value = true;
  try {
    await pedir("/senha", { atual: senhas.atual, nova: senhas.nova });
    emitir("trocada");
  } catch (falha) {
    if (!sessaoAcabou(falha)) erro.value = falha.message;
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <form class="formulario" @submit.prevent="salvar">
    <slot name="titulo" />
    <!-- escondido: diz ao gerenciador de senhas do navegador de qual conta é a senha nova -->
    <input :value="sessao.conta?.usuario" type="text" name="username" autocomplete="username" readonly hidden>
    <label for="atual">{{ rotuloDaAtual }}</label>
    <input id="atual" v-model="senhas.atual" class="campo" type="password" autocomplete="current-password" required>
    <label for="nova">Senha nova (10 ou mais)</label>
    <input id="nova" v-model="senhas.nova" class="campo" type="password" autocomplete="new-password" minlength="10" required>
    <label for="repetir-nova">Repita a nova</label>
    <input id="repetir-nova" v-model="senhas.repetir" class="campo" type="password" autocomplete="new-password" required>
    <p class="erro" role="alert">{{ erro }}</p>
    <button type="submit" class="botao-principal" :disabled="enviando">Salvar</button>
    <slot name="saida" />
  </form>
</template>
