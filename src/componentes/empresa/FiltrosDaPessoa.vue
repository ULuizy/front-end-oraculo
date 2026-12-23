<script setup>
// Os filtros de UMA pessoa: em qual coluna do banco cada um se aplica e que valores ela pode ver.
import { computed, ref, watch } from "vue";
import { consultar, empresa, filtroNovo, lugarNovo, paraEnviar, TODAS } from "../../estado/empresa.js";
import Icone from "../Icone.vue";

defineProps({ impedida: Boolean });
const filtros = defineModel({ type: Array, required: true });
const alcance = ref(null); // { filtradas, livres, bloqueadas }

const todasAsColunas = computed(() => [...new Set(Object.values(empresa.estrutura ?? {}).flat())].sort());
const colunasDe = (tabela) => (tabela === TODAS ? todasAsColunas.value : empresa.estrutura[tabela] ?? []);

async function verAlcance() {
  alcance.value = await consultar("/alcance", { filtros: paraEnviar(filtros.value) });
}
watch(filtros, () => (alcance.value = null), { deep: true }); // era o alcance de antes da mudança

/** As tabelas do banco da empresa: lidas só se há filtro para mostrar, ou ao criar o primeiro. */
async function lerEstrutura() {
  empresa.estrutura ??= await consultar("/estrutura");
}
async function criarFiltro() {
  await lerEstrutura();
  if (empresa.estrutura) filtros.value.push(filtroNovo());
}
watch(() => filtros.value.length, (quantos) => quantos && lerEstrutura(), { immediate: true });
</script>

<template>
  <p v-if="filtros.length && !empresa.estrutura" class="dica">Lendo as tabelas da empresa…</p>
  <template v-else>
    <p v-if="!filtros.length" class="dica">Sem filtro, a pessoa não vê nada. Crie um: por exemplo, <strong>vendedor</strong>, na coluna que guarda o vendedor, com o número dela.</p>
    <fieldset v-for="(filtro, i) in filtros" :key="i" class="filtro" :disabled="impedida">
      <label>Nome do filtro<input v-model="filtro.nome" class="campo" maxlength="100" placeholder="vendedor" required></label>
      <div v-for="(lugar, j) in filtro.lugares" :key="j" class="lugar">
        <label>Tabela
          <select v-model="lugar.tabela" class="campo" @change="lugar.coluna = ''">
            <option :value="TODAS">toda tabela que tiver a coluna</option>
            <option v-for="(_, tabela) in empresa.estrutura" :key="tabela" :value="tabela">{{ tabela }}</option>
          </select>
        </label>
        <label>Coluna
          <select v-model="lugar.coluna" class="campo" :required="lugar.tabela === TODAS">
            <option value="">{{ lugar.tabela === TODAS ? "escolha a coluna" : "nenhuma: vê a tabela inteira" }}</option>
            <option v-for="coluna in colunasDe(lugar.tabela)" :key="coluna" :value="coluna">{{ coluna }}</option>
          </select>
        </label>
        <button v-if="filtro.lugares.length > 1" type="button" class="botao-vidro redondo" aria-label="Tirar esta tabela" @click="filtro.lugares.splice(j, 1)"><Icone nome="fechar" /></button>
      </div>
      <label>O que ela pode ver, um valor por linha, como está no banco (em geral, o número)
        <textarea v-model="filtro.valores" class="campo valores" rows="2" spellcheck="false" required></textarea>
      </label>
      <div class="acoes-da-pessoa">
        <button type="button" class="botao-vidro pequeno" @click="filtro.lugares.push(lugarNovo(''))">Outra tabela</button>
        <button type="button" class="botao-vidro pequeno" @click="filtros.splice(i, 1)"><Icone nome="lixeira" />Tirar filtro</button>
      </div>
    </fieldset>
    <div class="acoes-da-pessoa">
      <button type="button" class="botao-vidro pequeno novo-filtro" :disabled="impedida" @click="criarFiltro">Novo filtro</button>
      <button v-if="filtros.length" type="button" class="botao-vidro pequeno" @click="verAlcance">Ver o alcance</button>
    </div>
    <dl v-if="alcance" class="alcance">
      <dt>Só a parte dela ({{ alcance.filtradas.length }})</dt><dd>{{ alcance.filtradas.join(", ") || "nenhuma" }}</dd>
      <dt>Inteiras ({{ alcance.livres.length }})</dt><dd>{{ alcance.livres.join(", ") || "nenhuma" }}</dd>
      <dt>Bloqueadas ({{ alcance.bloqueadas.length }})</dt><dd>{{ alcance.bloqueadas.join(", ") || "nenhuma" }}</dd>
    </dl>
    <p v-if="filtros.length" class="dica">Tabela que você não escolheu segue as ligações do banco: o item de uma venda só aparece se a venda aparecer. Sem ligação, fica bloqueada. Com mais de um filtro, todos valem ao mesmo tempo.</p>
  </template>
</template>
