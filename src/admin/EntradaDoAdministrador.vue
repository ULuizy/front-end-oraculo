<script setup>
// O login do administrador. A conta do chat não entra aqui, e esta não entra no chat.
import { onMounted, reactive, ref, useTemplateRef } from "vue";
import { admin, entrar } from "./estado.js";

const dados = reactive({ email: "", senha: "" });
const erro = ref(admin.aviso);
const enviando = ref(false);
const email = useTemplateRef("email");
onMounted(() => email.value.focus());

async function enviar() {
  erro.value = "";
  enviando.value = true;
  try {
    await entrar(dados.email, dados.senha);
  } catch (falha) {
    erro.value = falha.message;
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <main class="dj-entrada">
    <h1>Administração do Oráculo</h1>
    <form @submit.prevent="enviar">
      <p v-if="erro" class="dj-erro" role="alert">{{ erro }}</p>
      <label for="admin-email">E-mail:</label>
      <input id="admin-email" ref="email" v-model="dados.email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required>
      <label for="admin-senha">Senha:</label>
      <input id="admin-senha" v-model="dados.senha" type="password" autocomplete="current-password" required>
      <button type="submit" class="dj-botao forte" :disabled="enviando">Acessar</button>
    </form>
  </main>
</template>
