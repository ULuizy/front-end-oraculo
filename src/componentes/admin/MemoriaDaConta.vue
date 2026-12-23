<script setup>
// As lembranças da conta aberta, também as esquecidas (que ficam no histórico).
import { computed, ref } from "vue";
import { admin, mudarMemoria } from "../../estado/administracao.js";
import { quando } from "../../formatos.js";
import Lembranca from "../Lembranca.vue";
import NovaLembranca from "../NovaLembranca.vue";

const props = defineProps({ desativada: Boolean });

const ABAS = [
  { nome: "ativas", rotulo: "Ativas", vazia: "Nada guardado ainda." },
  { nome: "esquecidas", rotulo: "Esquecidas", vazia: "Nada foi esquecido." },
];
const aba = ref(ABAS[0]);
const grupos = computed(() => {
  const todas = admin.ficha?.memoria ?? [];
  return { ativas: todas.filter((item) => !item.esquecida_em), esquecidas: todas.filter((item) => item.esquecida_em) };
});
const itens = computed(() => grupos.value[aba.value.nome]);
const editavel = computed(() => aba.value.nome === "ativas" && !props.desativada);

const datas = ({ tipo, criada_em, esquecida_em }) =>
  esquecida_em ? `guardada ${quando(criada_em)} · esquecida ${quando(esquecida_em)}` : `${tipo} · guardada ${quando(criada_em)}`;
</script>

<template>
  <section class="bloco">
    <div class="bloco-topo">
      <h3>Memória</h3>
      <div class="abas-pequenas" role="group" aria-label="Quais lembranças">
        <button v-for="opcao in ABAS" :key="opcao.nome" type="button" :aria-pressed="opcao.nome === aba.nome" @click="aba = opcao">{{ opcao.rotulo }} <span class="contagem">{{ grupos[opcao.nome].length }}</span></button>
      </div>
    </div>
    <p v-if="!admin.ficha" class="fraco">Carregando…</p>
    <p v-else-if="!itens.length" class="fraco">{{ aba.vazia }}</p>
    <TransitionGroup :key="aba.nome" tag="ul" name="dissolver" class="lembrancas">
      <Lembranca v-for="item in itens" :key="item.id" :item="item" :tipo="item.tipo" :editavel="editavel" :detalhe="datas(item)" @mudar="mudarMemoria" />
    </TransitionGroup>
    <NovaLembranca v-if="editavel" :guardar="mudarMemoria" />
  </section>
</template>
