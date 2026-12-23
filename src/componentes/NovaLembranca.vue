<script setup>
import { ref } from "vue";
import Icone from "./Icone.vue";

const props = defineProps({ guardar: { type: Function, required: true } }); // devolve true se deu certo
const tipo = ref("fato");
const texto = ref("");

async function enviar() {
  if (await props.guardar({ acao: "incluir", tipo: tipo.value, texto: texto.value })) texto.value = "";
}
</script>

<template>
  <form class="nova-lembranca" @submit.prevent="enviar">
    <select v-model="tipo" aria-label="Tipo"><option value="fato">Fato</option><option value="jeito">Jeito</option></select>
    <input v-model="texto" maxlength="150" placeholder="Algo novo para lembrar" aria-label="Nova lembrança" required>
    <button type="submit" class="botao-luz" aria-label="Guardar"><Icone nome="mais" /></button>
  </form>
</template>
