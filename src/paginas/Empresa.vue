<script setup>
// A página da conta Empresa: os funcionários e o que cada um vê.
import { computed } from "vue";
import { carregar, empresa } from "../estado/empresa.js";
import PessoaDaEmpresa from "../componentes/empresa/PessoaDaEmpresa.vue";
import PessoasDaEmpresa from "../componentes/empresa/PessoasDaEmpresa.vue";
import MolduraDeGestao from "../componentes/MolduraDeGestao.vue";
import "../estilos/empresa.css";

const secoes = computed(() => (empresa.dados ? [{ nome: "pessoas", rotulo: "Pessoas", icone: "contas", total: empresa.dados.pessoas.length }] : []));
carregar();
</script>

<template>
  <MolduraDeGestao secao="pessoas" :titulo="empresa.dados?.empresa ?? 'Empresa'" sem-permissao="Área da empresa" :secoes="secoes" :recusa="empresa.recusa" :pronta="Boolean(empresa.dados)">
    <PessoasDaEmpresa />
    <template #ficha><PessoaDaEmpresa /></template>
  </MolduraDeGestao>
</template>
