<script setup>
// Quem entrou com a senha gerada pela empresa cria a própria antes de qualquer outra coisa.
import { sair, sessao } from "../estado/sessao.js";
import { quando } from "../formatos.js";
import FormularioDeSenha from "./FormularioDeSenha.vue";
import "../estilos/entrada.css";

defineProps({ aviso: { type: Object, required: true } }); // { por, quando }
</script>

<template>
  <main class="senha-provisoria vidro">
    <FormularioDeSenha rotulo-da-atual="Senha que você recebeu" @trocada="sessao.conta.senha_provisoria = null">
      <template #titulo>
        <h2>Crie a sua senha</h2>
        <p class="dica">{{ aviso.por ?? "A sua empresa" }} gerou uma senha para a sua conta em {{ quando(aviso.quando) }}. Se não foi você quem pediu, fale com a sua empresa.</p>
      </template>
      <template #saida><button type="button" class="link" @click="sair">Sair</button></template>
    </FormularioDeSenha>
  </main>
</template>
