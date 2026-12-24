<script setup>
// A coluna da direita: cada filtro com as opções em links, como no Django.
import { computed, ref } from "vue";
import { falar } from "./estado.js";

const props = defineProps({
  secao: { type: Object, required: true },
  empresa: { type: String, default: "" }, // o nome da escolhida
  escolhas: { type: Object, required: true }, // { filtro: valor }
});
const emitir = defineEmits(["escolher"]);
const MUITAS = 12; // acima disso, a lista de empresas vira uma caixa de escolha

const empresas = ref(null); // [[numero, nome]], só depois que a pessoa pede para escolher
const erro = ref("");

const porEmpresa = computed(() => {
  const escolhida = props.escolhas.empresa;
  return empresas.value ?? (escolhida ? [[escolhida, props.empresa || `nº ${escolhida}`]] : []);
});
const grupos = computed(() => [
  ...props.secao.filtros,
  ...(props.secao.por_empresa ? [{ nome: "empresa", rotulo: "Empresa", opcoes: porEmpresa.value }] : []),
]);
async function verEmpresas() {
  try {
    empresas.value = (await falar("/empresas/opcoes")).map(({ id, nome }) => [String(id), nome]);
    erro.value = "";
  } catch (falha) {
    erro.value = falha.message;
  }
}
const limpar = () => emitir("escolher", Object.fromEntries(Object.keys(props.escolhas).map((nome) => [nome, ""])));
</script>

<template>
  <aside class="dj-filtros" aria-label="Filtros">
    <h2>Filtro</h2>
    <button v-if="Object.keys(escolhas).length" type="button" class="dj-limpar" @click="limpar">✕ Limpar todos os filtros</button>
    <section v-for="{ nome, rotulo, opcoes } in grupos" :key="nome">
      <h3>Por {{ rotulo.toLowerCase() }}</h3>
      <select v-if="opcoes.length > MUITAS" :value="escolhas[nome] ?? ''" :aria-label="rotulo" @change="emitir('escolher', { [nome]: $event.target.value })">
        <option value="">Todos</option><option v-for="[valor, texto] in opcoes" :key="valor" :value="valor">{{ texto }}</option>
      </select>
      <ul v-else>
        <li v-for="[valor, texto] in [['', 'Todos'], ...opcoes]" :key="valor">
          <button type="button" :aria-pressed="(escolhas[nome] ?? '') === valor" @click="emitir('escolher', { [nome]: valor })">{{ texto }}</button>
        </li>
      </ul>
      <button v-if="nome === 'empresa' && !empresas" type="button" @click="verEmpresas">Escolher empresa…</button>
    </section>
    <p v-if="erro" class="dj-erro" role="alert">{{ erro }}</p>
  </aside>
</template>
