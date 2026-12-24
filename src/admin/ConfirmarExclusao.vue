<script setup>
// "Tem certeza?": diz o que some junto e pede a palavra. O servidor confere de novo.
import { computed, ref } from "vue";
import { AO_APAGAR } from "./notas.js";

const props = defineProps({
  secao: { type: Object, required: true },
  itens: { type: Array, required: true }, // os nomes do que vai ser apagado
  ocupado: Boolean,
});
defineEmits(["apagar", "desistir"]);
const PALAVRA = "apagar";
const confirmacao = ref("");
const confere = computed(() => confirmacao.value.trim().toLowerCase() === PALAVRA);
const junto = computed(() => AO_APAGAR[props.secao.nome] ?? []);
</script>

<template>
  <h1>Tem certeza?</h1>
  <p>{{ itens.length === 1 ? "Será apagado para sempre" : `Serão apagados para sempre ${itens.length} itens` }} de {{ secao.rotulo }}:</p>
  <ul class="dj-resumo"><li v-for="(item, i) in itens" :key="i">{{ item }}</li></ul>
  <template v-if="junto.length">
    <p>E também:</p>
    <ul class="dj-resumo"><li v-for="texto in junto" :key="texto">{{ texto }}</li></ul>
  </template>
  <p><strong>Não tem volta.</strong></p>
  <form class="dj-formulario" @submit.prevent="$emit('apagar', confirmacao)">
    <div class="dj-linha"><label for="confirmar">Escreva {{ PALAVRA }}:</label><input id="confirmar" v-model="confirmacao" autocomplete="off" autocapitalize="none" spellcheck="false"></div>
    <div class="dj-salvar">
      <button type="submit" class="dj-botao perigo" :disabled="!confere || ocupado">Sim, tenho certeza</button>
      <button type="button" class="dj-botao" @click="$emit('desistir')">Não, voltar</button>
    </div>
  </form>
</template>
