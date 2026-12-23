<script setup>
// A situação da conta: desativada, com sessão aberta (não quer dizer "online") ou só ativa.
import { computed } from "vue";
import { admin } from "../../estado/administracao.js";

const props = defineProps({ conta: { type: Object, required: true } });
const situacao = computed(() => {
  if (props.conta.desativada_em) return { rotulo: "Desativada", classe: "apagado" };
  if (admin.dados.com_sessao.includes(props.conta.usuario)) return { rotulo: "Sessão aberta", classe: "viva" };
  return { rotulo: "Ativa", classe: "" };
});
</script>

<template>
  <span class="selo" :class="situacao.classe">{{ situacao.rotulo }}</span>
</template>
