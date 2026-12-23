<script setup>
// As seções agrupadas: a página de início e o menu da esquerda são a mesma lista.
import { computed, ref } from "vue";
import { admin } from "./estado.js";

defineProps({ comBusca: Boolean, atual: { type: String, default: "" }, totais: { type: Object, default: null } });
const busca = ref("");
const grupos = computed(() => {
  const achadas = admin.secoes.filter(({ rotulo }) => rotulo.toLowerCase().includes(busca.value.trim().toLowerCase()));
  const grupos = {};
  for (const secao of achadas) (grupos[secao.grupo] ??= []).push(secao);
  return Object.entries(grupos);
});
</script>

<template>
  <nav aria-label="Seções">
    <input v-if="comBusca" v-model="busca" type="search" class="dj-filtrar-menu" placeholder="Comece a digitar para filtrar…" aria-label="Filtrar as seções">
    <table v-for="[grupo, secoes] in grupos" :key="grupo" class="dj-modulo">
      <caption>{{ grupo }}</caption>
      <tbody>
        <tr v-for="secao in secoes" :key="secao.nome" :class="{ atual: secao.nome === atual }">
          <th scope="row"><RouterLink :to="`/admin/${secao.nome}`" :aria-current="secao.nome === atual ? 'page' : undefined">{{ secao.rotulo }}</RouterLink></th>
          <td v-if="totais" class="numero">{{ totais[secao.nome] }}</td>
          <td><RouterLink v-if="secao.cria" :to="`/admin/${secao.nome}/novo`" class="dj-mais" :aria-label="`Adicionar ${secao.um}`">Adicionar</RouterLink></td>
          <td v-if="totais"><RouterLink :to="`/admin/${secao.nome}`" :class="secao.cria ? 'dj-lapis' : 'dj-olho'">{{ secao.cria ? "Modificar" : "Ver" }}</RouterLink></td>
        </tr>
      </tbody>
    </table>
  </nav>
</template>
