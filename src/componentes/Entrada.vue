<script setup>
// Entrar ou criar conta (com convite).
import { onMounted, reactive, ref, useTemplateRef } from "vue";
import { cadastrar, entrar, sessao } from "../estado/sessao.js";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import "../estilos/entrada.css";

const criando = ref(false);
const enviando = ref(false);
const erro = ref(sessao.aviso);
const dados = reactive({ nome: "", senha: "", repetir: "", convite: "" });
const nome = useTemplateRef("nome");

onMounted(() => nome.value.focus());

function alternar() {
  criando.value = !criando.value;
  erro.value = "";
}

async function enviar() {
  if (criando.value && dados.senha !== dados.repetir) {
    erro.value = "As duas senhas não são iguais.";
    return;
  }
  erro.value = "";
  enviando.value = true;
  try {
    const { nome, senha, convite } = dados;
    await (criando.value ? cadastrar({ nome, senha, convite }) : entrar({ nome, senha }));
  } catch (falha) {
    erro.value = falha.message;
  } finally {
    enviando.value = false;
  }
}
</script>

<template>
  <main class="entrada">
    <div class="entrada-conteudo">
      <NucleoDaAlma class="grande" principal detalhado />
      <h1 class="marca-grande">Oráculo</h1>
      <p class="lema">pergunte aos seus dados</p>
      <form class="cartao vidro luz formulario" @submit.prevent="enviar">
        <template v-if="criando"> <!-- antes do e-mail: depois das senhas, o Chrome não reconhece o usuário -->
          <label for="convite">Código do convite</label>
          <input id="convite" v-model="dados.convite" class="campo" autocomplete="off" autocapitalize="none" spellcheck="false" required>
        </template>
        <label for="nome">E-mail</label>
        <input id="nome" ref="nome" v-model="dados.nome" class="campo" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required>
        <label for="senha">Senha</label>
        <input id="senha" v-model="dados.senha" class="campo" type="password" :autocomplete="criando ? 'new-password' : 'current-password'" required>
        <template v-if="criando">
          <label for="repetir">Repita a senha</label>
          <input id="repetir" v-model="dados.repetir" class="campo" type="password" autocomplete="new-password" required>
          <p class="dica">A senha precisa de pelo menos 10 caracteres.</p>
        </template>
        <button type="submit" class="botao-principal" :disabled="enviando">{{ criando ? "Criar conta" : "Entrar" }}</button>
        <p class="erro" role="alert">{{ erro }}</p>
        <button type="button" class="link" @click="alternar">{{ criando ? "Já tenho conta" : "Criar conta" }}</button>
      </form>
    </div>
  </main>
</template>
