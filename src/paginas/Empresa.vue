<script setup>
// A página da conta Empresa: os funcionários, o que cada um vê e o banco de dados dela.
import { computed, ref } from "vue";
import { carregar, empresa } from "../estado/empresa.js";
import BancoDaEmpresa from "../componentes/empresa/BancoDaEmpresa.vue";
import PessoaDaEmpresa from "../componentes/empresa/PessoaDaEmpresa.vue";
import PessoasDaEmpresa from "../componentes/empresa/PessoasDaEmpresa.vue";
import MolduraDeGestao from "../componentes/MolduraDeGestao.vue";
import "../estilos/empresa.css";

const secao = ref("pessoas");
const secoes = computed(() => (empresa.dados ? [
  { nome: "pessoas", rotulo: "Pessoas", icone: "contas", total: empresa.dados.pessoas.length },
  { nome: "banco", rotulo: "Banco de dados", icone: "banco" },
] : []));
carregar();
</script>

<template>
  <MolduraDeGestao v-model:secao="secao" :titulo="empresa.dados?.empresa ?? 'Empresa'" sem-permissao="Área da empresa" :secoes="secoes" :recusa="empresa.recusa" :pronta="Boolean(empresa.dados)">
    <PessoasDaEmpresa v-if="secao === 'pessoas'" @conectar="secao = 'banco'" />
    <BancoDaEmpresa v-else />
    <template #ficha><PessoaDaEmpresa v-if="secao === 'pessoas'" /></template>
  </MolduraDeGestao>
</template>
