<script setup>
import { reactive, ref, useTemplateRef } from "vue";
import { pedir } from "../api.js";
import { dizer } from "../estado/conversa.js";
import { sessao, sessaoAcabou } from "../estado/sessao.js";
import "../estilos/entrada.css";

const janela = useTemplateRef("janela");
const erro = ref("");
const enviando = ref(false);
const senhas = reactive({ atual: "", nova: "", repetir: "" });

function limpar() {
  Object.assign(senhas, { atual: "", nova: "", repetir: "" });
  erro.value = "";
}

function abrir() {
  limpar();
  janela.value.showModal();
}

async function salvar() {
  if (senhas.nova !== senhas.repetir) {
    erro.value = "As duas senhas novas não são iguais.";
    return;
  }
  erro.value = "";
  enviando.value = true;
  try {
    await pedir("/senha", { atual: senhas.atual, nova: senhas.nova });
    janela.value.close();
    dizer("Pronto, sua senha foi trocada.");
  } catch (falha) {
    if (!sessaoAcabou(falha)) erro.value = falha.message;
  } finally {
    enviando.value = false;
  }
}

defineExpose({ abrir });
</script>

<template>
  <dialog ref="janela" class="vidro" aria-labelledby="titulo-da-troca" @close="limpar">
    <form class="formulario" @submit.prevent="salvar">
      <h2 id="titulo-da-troca">Trocar senha</h2>
      <!-- escondido: diz ao gerenciador de senhas do navegador de qual conta é a senha nova -->
      <input :value="sessao.conta?.usuario" type="text" name="username" autocomplete="username" readonly hidden>
      <label for="atual">Senha atual</label>
      <input id="atual" v-model="senhas.atual" class="campo" type="password" autocomplete="current-password" required>
      <label for="nova">Senha nova (10 ou mais)</label>
      <input id="nova" v-model="senhas.nova" class="campo" type="password" autocomplete="new-password" minlength="10" required>
      <label for="repetir-nova">Repita a nova</label>
      <input id="repetir-nova" v-model="senhas.repetir" class="campo" type="password" autocomplete="new-password" required>
      <p class="erro" role="alert">{{ erro }}</p>
      <button type="submit" class="botao-principal" :disabled="enviando">Salvar</button>
      <button type="button" class="link" @click="janela.close()">Cancelar</button>
    </form>
  </dialog>
</template>
