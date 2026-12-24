<script setup>
// A senha de outra pessoa: uma escolhida aqui ou uma sorteada. A própria fica em "Alterar senha", que pede a atual.
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { admin, anunciar, caminhoDe, enderecoDe, falar } from "./estado.js";

const COM_SENHA = ["contas", "administradores"];
const { secao, id } = useRoute().params;
const roteador = useRouter();
const campos = reactive({ nova: "", repetir: "", provisoria: true, erro: "", ocupado: false });
const doChat = secao === "contas";
const recusa = computed(() => {
  if (!COM_SENHA.includes(secao)) return "Aqui não há senha para mudar.";
  return !doChat && id === admin.eu.email ? "A sua própria senha muda em Alterar senha, no alto da página." : "";
});

async function mudar(nova) {
  campos.erro = nova === campos.repetir || !nova ? "" : "As duas senhas não são iguais.";
  if (campos.erro) return;
  campos.ocupado = true;
  try {
    const { senha_nova } = await falar(`${caminhoDe(secao, id)}/senha`, { nova, provisoria: campos.provisoria });
    await roteador.push(enderecoDe(secao, id));
    if (nova) anunciar(`A senha de “${id}” foi alterada. A antiga deixou de valer.`);
    else anunciar(`A senha antiga de “${id}” deixou de valer. Senha nova:`, senha_nova);
  } catch (falha) {
    campos.erro = falha.message;
  } finally {
    campos.ocupado = false;
  }
}
</script>

<template>
  <h1>Mudar a senha</h1>
  <p v-if="recusa || campos.erro" class="dj-erro" role="alert">{{ recusa || campos.erro }}</p>
  <form v-if="!recusa" class="dj-formulario" @submit.prevent="mudar(campos.nova)">
    <p class="dj-ajuda">Senha nova de <strong>{{ id }}</strong>. As sessões abertas dessa pessoa caem na hora.</p>
    <fieldset>
      <div class="dj-linha"><label for="n-nova" class="obrigatorio">Senha nova:</label><input id="n-nova" v-model="campos.nova" type="password" autocomplete="new-password" minlength="10" maxlength="200" required><p class="dj-ajuda">Pelo menos 10 caracteres, sem a parte do e-mail antes do @.</p></div>
      <div class="dj-linha"><label for="n-repetir" class="obrigatorio">Repita a nova:</label><input id="n-repetir" v-model="campos.repetir" type="password" autocomplete="new-password" maxlength="200" required></div>
      <div v-if="doChat" class="dj-linha"><label class="dj-caixa"><input v-model="campos.provisoria" type="checkbox"> Pedir que a pessoa crie a própria senha ao entrar</label><p class="dj-ajuda">Desmarque para esta senha valer de vez.</p></div>
    </fieldset>
    <div class="dj-salvar">
      <button type="submit" class="dj-botao forte" :disabled="campos.ocupado">Mudar a senha</button>
      <button type="button" class="dj-botao" :disabled="campos.ocupado" @click="mudar('')">Sortear uma senha</button>
      <RouterLink :to="enderecoDe(secao, id)" class="dj-botao">Voltar</RouterLink>
    </div>
  </form>
</template>
