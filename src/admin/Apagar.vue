<script setup>
// A página de apagar um registro só, aberta pela ficha dele. Vários de uma vez: na lista.
import { computed } from "vue";
import { useRouter } from "vue-router";
import ConfirmarExclusao from "./ConfirmarExclusao.vue";
import { anunciar, apagar, enderecoDe, secaoDe } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { secao: nome, id, estado, tentar } = usarFormulario();
const roteador = useRouter();
const secao = secaoDe(nome);
const item = computed(() => estado.registro[secao.colunas[0].nome] || id);

const confirmar = (confirmacao) => tentar(async () => {
  const texto = await apagar(nome, [id], confirmacao);
  await roteador.push(`/admin/${nome}`);
  anunciar(texto);
});
</script>

<template>
  <ConfirmarExclusao v-if="estado.registro" :secao="secao" :itens="[item]" :ocupado="estado.ocupado" @apagar="confirmar" @desistir="roteador.push(enderecoDe(nome, id))" />
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
</template>
