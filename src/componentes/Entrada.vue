<script setup>
// Entrar, cadastrar uma empresa nova (aberto) ou entrar numa que já existe, com convite.
import { computed, onMounted, reactive, ref, useTemplateRef } from "vue";
import { cadastrar, entrar, sessao } from "../estado/sessao.js";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import "../estilos/entrada.css";

const modo = ref("entrar"); // "entrar", "empresa" ou "convite"
const criando = computed(() => modo.value !== "entrar");
const enviando = ref(false);
const erro = ref(sessao.aviso);
const dados = reactive({ nome: "", senha: "", repetir: "", empresa: "", convite: "" });
const nome = useTemplateRef("nome");

onMounted(() => nome.value.focus());

function mudarPara(novo) {
  modo.value = novo;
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
    const { nome, senha } = dados;
    await (criando.value ? cadastrar(modo.value, { nome, senha, [modo.value]: dados[modo.value] }) : entrar({ nome, senha }));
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
        <!-- antes do e-mail: depois das senhas, o Chrome não reconhece o usuário -->
        <template v-if="modo === 'empresa'">
          <label for="empresa">Nome da empresa</label>
          <input id="empresa" v-model="dados.empresa" class="campo" autocomplete="organization" maxlength="100" required>
        </template>
        <template v-else-if="modo === 'convite'">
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
        <button type="submit" class="botao-principal" :disabled="enviando">{{ { entrar: "Entrar", empresa: "Criar conta da empresa", convite: "Criar conta" }[modo] }}</button>
        <p class="erro" role="alert">{{ erro }}</p>
        <button v-if="modo !== 'empresa'" type="button" class="link" @click="mudarPara('empresa')">Cadastrar minha empresa</button>
        <button v-if="modo !== 'convite'" type="button" class="link" @click="mudarPara('convite')">Tenho um convite</button>
        <button v-if="criando" type="button" class="link" @click="mudarPara('entrar')">Já tenho conta</button>
      </form>
    </div>
  </main>
</template>
