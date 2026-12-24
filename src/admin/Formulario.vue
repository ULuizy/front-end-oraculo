<script setup>
// Escolhe o formulário da seção. As que só se veem usam o mesmo, sem campos.
import { useRoute } from "vue-router";
import { secaoDe } from "./estado.js";
import FormularioDaConta from "./FormularioDaConta.vue";
import FormularioDaEmpresa from "./FormularioDaEmpresa.vue";
import FormularioDaMemoria from "./FormularioDaMemoria.vue";
import FormularioDoConvite from "./FormularioDoConvite.vue";
import SoLeitura from "./SoLeitura.vue";

const FORMULARIOS = { contas: FormularioDaConta, empresas: FormularioDaEmpresa, memorias: FormularioDaMemoria, convites: FormularioDoConvite };
const { params, meta } = useRoute();
const secao = secaoDe(params.secao);
const muda = secao.cria && (meta.novo || secao.nome !== "convites"); // convite criado não se muda, só se vê
const formulario = muda ? FORMULARIOS[secao.nome] : SoLeitura;
</script>

<template>
  <p v-if="meta.novo && !secao.cria" class="dj-erro" role="alert">Aqui não se adiciona {{ secao.um }}.</p>
  <template v-else>
    <h1>{{ meta.novo ? "Adicionar" : muda ? "Modificar" : "Ver" }} {{ secao.um }}</h1>
    <component :is="formulario" />
  </template>
</template>
