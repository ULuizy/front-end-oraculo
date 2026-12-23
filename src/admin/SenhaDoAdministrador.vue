<script setup>
import { reactive } from "vue";
import { admin, anunciar, falar } from "./estado.js";

const campos = reactive({ atual: "", nova: "", repetir: "", erro: "", ocupado: false });

async function salvar() {
  campos.erro = campos.nova === campos.repetir ? "" : "As duas senhas novas não são iguais.";
  if (campos.erro) return;
  campos.ocupado = true;
  try {
    await falar("/senha", { atual: campos.atual, nova: campos.nova });
    anunciar("Senha alterada. As suas outras sessões foram encerradas.");
    Object.assign(campos, { atual: "", nova: "", repetir: "" });
  } catch (falha) {
    campos.erro = falha.message;
  } finally {
    campos.ocupado = false;
  }
}
</script>

<template>
  <h1>Alterar senha</h1>
  <p v-if="campos.erro" class="dj-erro" role="alert">{{ campos.erro }}</p>
  <form class="dj-formulario" @submit.prevent="salvar">
    <input :value="admin.eu.email" type="text" autocomplete="username" readonly hidden> <!-- para o gerenciador de senhas -->
    <fieldset>
      <div class="dj-linha"><label for="s-atual" class="obrigatorio">Senha atual:</label><input id="s-atual" v-model="campos.atual" type="password" autocomplete="current-password" required></div>
      <div class="dj-linha"><label for="s-nova" class="obrigatorio">Senha nova:</label><input id="s-nova" v-model="campos.nova" type="password" autocomplete="new-password" minlength="10" required><p class="dj-ajuda">Pelo menos 10 caracteres, sem a parte do e-mail antes do @.</p></div>
      <div class="dj-linha"><label for="s-repetir" class="obrigatorio">Repita a nova:</label><input id="s-repetir" v-model="campos.repetir" type="password" autocomplete="new-password" required></div>
    </fieldset>
    <div class="dj-salvar"><button type="submit" class="dj-botao forte" :disabled="campos.ocupado">Alterar minha senha</button></div>
  </form>
</template>
