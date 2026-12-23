<script setup>
import { ref, useTemplateRef } from "vue";
import { dizer } from "../estado/conversa.js";
import FormularioDeSenha from "./FormularioDeSenha.vue";
import "../estilos/entrada.css";

const janela = useTemplateRef("janela");
const vez = ref(0); // formulário novo a cada abertura: nenhuma senha fica digitada

function abrir() {
  vez.value++;
  janela.value.showModal();
}

function concluir() {
  janela.value.close();
  dizer("Pronto, sua senha foi trocada.");
}

defineExpose({ abrir });
</script>

<template>
  <dialog ref="janela" class="vidro" aria-labelledby="titulo-da-troca" @close="vez++">
    <FormularioDeSenha :key="vez" @trocada="concluir">
      <template #titulo><h2 id="titulo-da-troca">Trocar senha</h2></template>
      <template #saida><button type="button" class="link" @click="janela.close()">Cancelar</button></template>
    </FormularioDeSenha>
  </dialog>
</template>
