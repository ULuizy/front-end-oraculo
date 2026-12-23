<script setup>
// A página principal: o céu e, na frente dele, a entrada ou o chat.
import CeuDaAlma from "../componentes/CeuDaAlma.vue";
import Chat from "../componentes/Chat.vue";
import Entrada from "../componentes/Entrada.vue";
import SenhaProvisoria from "../componentes/SenhaProvisoria.vue";
import { conferirSessao, sessao } from "../estado/sessao.js";
import "../estilos/alma.css";

if (!sessao.conferida) conferirSessao(); // ao voltar de outra página, já se sabe
</script>

<template>
  <CeuDaAlma />
  <template v-if="sessao.conferida">
    <Entrada v-if="!sessao.conta" />
    <SenhaProvisoria v-else-if="sessao.conta.senha_provisoria" :aviso="sessao.conta.senha_provisoria" />
    <Chat v-else :conta="sessao.conta" />
  </template>
</template>
