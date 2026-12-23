<script setup>
// O que a Administração e a Empresa têm em comum: topo, recusa e o menu das seções.
import Icone from "./Icone.vue";
import "../estilos/admin.css";

defineProps({
  titulo: { type: String, required: true },
  semPermissao: { type: String, required: true }, // o título quando o servidor recusa a pessoa
  secoes: { type: Array, required: true }, // { nome, rotulo, icone, total }
  recusa: { type: Error, default: null },
  pronta: Boolean,
});
const secao = defineModel("secao", { type: String });
</script>

<template>
  <div class="admin">
    <header class="admin-topo">
      <RouterLink class="admin-marca" to="/"><span class="ponto-da-alma" aria-hidden="true"></span><strong>Oráculo</strong><span>{{ titulo }}</span></RouterLink>
      <RouterLink class="botao-vidro" to="/" aria-label="Voltar ao chat"><Icone nome="voltar" /><span>Voltar ao chat</span></RouterLink>
    </header>

    <!-- quem não tem permissão vê só isto: os dados nem chegam ao navegador -->
    <main v-if="recusa" class="sem-acesso">
      <h1>{{ { 401: "Entre primeiro", 403: semPermissao }[recusa.status] ?? "Não consegui abrir" }}</h1>
      <p class="dica">{{ recusa.message }}</p>
      <RouterLink class="botao-principal" to="/">Ir para o chat</RouterLink>
    </main>

    <div v-else-if="pronta" class="admin-corpo">
      <nav class="admin-menu" aria-label="Seções">
        <button v-for="{ nome, rotulo, icone, total } in secoes" :key="nome" type="button" :aria-pressed="secao === nome" @click="secao = nome">
          <Icone :nome="icone" />{{ rotulo }}<span v-if="total" class="contagem">{{ total }}</span>
        </button>
      </nav>
      <main class="admin-conteudo"><slot /></main>
      <slot name="ficha" />
    </div>
  </div>
</template>
