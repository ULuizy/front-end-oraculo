<script setup>
// A lista de qualquer seção: busca, filtros, ordem, páginas e ações em vários. Tudo fica no endereço da página,
// então o botão voltar do navegador funciona e dá para guardar uma busca nos favoritos.
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { quando } from "../formatos.js";
import ConfirmarExclusao from "./ConfirmarExclusao.vue";
import { anunciar, apagar, enderecoDe, falar, secaoDe } from "./estado.js";
import FiltrosDaLista from "./FiltrosDaLista.vue";
import { NOTAS } from "./notas.js";
import { paginas } from "./paginas.js";

const rota = useRoute();
const roteador = useRouter();
const secao = secaoDe(rota.params.secao);
const busca = ref("");
const dados = ref(null); // { linhas, total, por_pagina } e, filtrada por empresa, o nome dela
const erro = ref("");
const escolhidos = ref([]);
const acao = ref("");
const apagando = ref(false); // na pergunta "Tem certeza?"
const ocupado = ref(false);
const APAGAR = "apagar"; // vale para toda seção
const acoes = [...secao.acoes, [APAGAR, "Apagar os itens escolhidos"]];
let pedido = 0;

const ordem = computed(() => rota.query.o || secao.ordem);
const pagina = computed(() => Number(rota.query.p) || 1);
const ultima = computed(() => Math.max(1, Math.ceil(dados.value.total / dados.value.por_pagina)));
const filtros = computed(() => {
  const { q: _q, o: _o, p: _p, ...resto } = rota.query;
  return resto;
});
const todos = computed({
  get: () => Boolean(dados.value.linhas.length) && escolhidos.value.length === dados.value.linhas.length,
  set: (sim) => (escolhidos.value = sim ? dados.value.linhas.map(({ id }) => id) : []),
});

async function carregar() {
  const este = ++pedido;
  escolhidos.value = [];
  apagando.value = false;
  busca.value = rota.query.q ?? "";
  try {
    const lidos = await falar(`/${secao.nome}?${new URLSearchParams(rota.query)}`); // a lista entende o mesmo endereço da página
    if (este === pedido) [dados.value, erro.value] = [lidos, ""]; // a pessoa pode já ter pedido outra
  } catch (falha) {
    if (este === pedido) erro.value = falha.message;
  }
}

/** Muda parte do endereço; vazio tira. Toda mudança volta para a primeira página, menos a de página. */
function ir(mudanca) {
  const novo = { ...rota.query, p: undefined, ...mudanca };
  roteador.push({ query: Object.fromEntries(Object.entries(novo).filter(([, valor]) => valor)) });
}
const ordenar = (nome) => ir({ o: ordem.value === nome ? `-${nome}` : nome });
const sentido = (nome) => ({ [nome]: "ascending", [`-${nome}`]: "descending" })[ordem.value] ?? "none";

const nomesEscolhidos = computed(() => dados.value.linhas.filter(({ id }) => escolhidos.value.includes(id)).map((linha) => linha[secao.colunas[0].nome] || "(vazio)"));

async function apagarEscolhidos(confirmacao) {
  ocupado.value = true;
  try {
    const texto = await apagar(secao.nome, escolhidos.value, confirmacao);
    acao.value = "";
    await carregar();
    anunciar(texto);
  } catch (falha) {
    erro.value = falha.message;
  } finally {
    ocupado.value = false;
  }
}

async function agir() {
  if (acao.value === APAGAR) return (apagando.value = true);
  try {
    const { mudaram } = await falar(`/${secao.nome}/acao`, { acao: acao.value, ids: escolhidos.value });
    anunciar(mudaram ? `Pronto. Itens alterados: ${mudaram} de ${escolhidos.value.length}.` : "Nada mudou: já estava assim.");
    acao.value = "";
    await carregar();
  } catch (falha) {
    erro.value = falha.message;
  }
}

watch(() => rota.fullPath, () => rota.params.secao === secao.nome && !rota.params.id && carregar(), { immediate: true });
</script>

<template>
  <template v-if="apagando">
    <p v-if="erro" class="dj-erro" role="alert">{{ erro }}</p>
    <ConfirmarExclusao :secao="secao" :itens="nomesEscolhidos" :ocupado="ocupado" @apagar="apagarEscolhidos" @desistir="apagando = false" />
  </template>
  <template v-else>
    <div class="dj-titulo">
      <h1>{{ secao.cria ? `Selecione ${secao.um} para modificar` : secao.rotulo }}</h1>
      <RouterLink v-if="secao.cria" :to="`/admin/${secao.nome}/novo`" class="dj-adicionar">Adicionar {{ secao.um }} +</RouterLink>
    </div>
    <p v-if="NOTAS[secao.nome]" class="dj-ajuda">{{ NOTAS[secao.nome] }}</p>
    <p v-if="erro" class="dj-erro" role="alert">{{ erro }}</p>

    <div v-if="dados" class="dj-lista" :class="{ 'com-filtros': secao.filtros.length || secao.por_empresa }">
      <div class="dj-resultado">
        <form v-if="secao.busca" class="dj-busca" role="search" @submit.prevent="ir({ q: busca.trim() })">
          <input v-model="busca" type="search" aria-label="Buscar" maxlength="200">
          <button type="submit" class="dj-botao">Pesquisar</button>
          <span v-if="rota.query.q">{{ dados.total }} {{ dados.total === 1 ? "resultado" : "resultados" }} (<button type="button" class="dj-link" @click="ir({ q: '' })">limpar</button>)</span>
        </form>
        <form v-if="dados.linhas.length" class="dj-acoes" @submit.prevent="agir">
          <label>Ação:
            <select v-model="acao"><option value="">---------</option><option v-for="[nome, rotulo] in acoes" :key="nome" :value="nome">{{ rotulo }}</option></select>
          </label>
          <button type="submit" class="dj-botao" :disabled="!acao || !escolhidos.length">Ir</button>
          <span>{{ escolhidos.length }} de {{ dados.linhas.length }} selecionados</span>
        </form>
        <div class="dj-tabela">
          <table v-if="dados.linhas.length">
            <thead>
              <tr>
                <th class="marcar"><input v-model="todos" type="checkbox" aria-label="Selecionar todos"></th>
                <th v-for="{ nome, rotulo, tipo } in secao.colunas" :key="nome" scope="col" :class="tipo" :aria-sort="sentido(nome)">
                  <button type="button" @click="ordenar(nome)">{{ rotulo }}</button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="linha in dados.linhas" :key="linha.id" :class="{ escolhida: escolhidos.includes(linha.id) }">
                <td class="marcar"><input v-model="escolhidos" type="checkbox" :value="linha.id" :aria-label="`Selecionar ${linha[secao.colunas[0].nome]}`"></td>
                <component :is="coluna ? 'td' : 'th'" v-for="({ nome, tipo }, coluna) in secao.colunas" :key="nome" :class="tipo">
                  <RouterLink v-if="!coluna" :to="enderecoDe(secao.nome, linha.id)">{{ linha[nome] || "(vazio)" }}</RouterLink>
                  <span v-else-if="tipo === 'sim_nao'" class="dj-marca-sn" :class="{ sim: linha[nome] }" role="img" :aria-label="linha[nome] ? 'Sim' : 'Não'">{{ linha[nome] ? "✓" : "✕" }}</span>
                  <template v-else-if="tipo === 'data'">{{ linha[nome] ? quando(linha[nome]) : "-" }}</template>
                  <template v-else>{{ linha[nome] ?? "-" }}</template>
                </component>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="dj-paginas">
          <template v-if="ultima > 1">
            <template v-for="(numero, i) in paginas(pagina, ultima)" :key="i">
              <span v-if="!numero">…</span>
              <strong v-else-if="numero === pagina" aria-current="page">{{ numero }}</strong>
              <button v-else type="button" @click="ir({ p: numero })">{{ numero }}</button>
            </template>
          </template>
          {{ dados.total }} {{ dados.total === 1 ? secao.um : secao.rotulo.toLowerCase() }}
        </p>
      </div>
      <FiltrosDaLista v-if="secao.filtros.length || secao.por_empresa" :secao="secao" :empresa="dados.empresa" :escolhas="filtros" @escolher="ir" />
    </div>
  </template>
</template>
