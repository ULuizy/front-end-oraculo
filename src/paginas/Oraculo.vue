<script setup>
// A página principal: o céu e, na frente dele, a entrada ou o chat.
import CeuDaAlma from "../componentes/CeuDaAlma.vue";
import Chat from "../componentes/Chat.vue";
import Entrada from "../componentes/Entrada.vue";
import { conferirSessao, sessao } from "../estado/sessao.js";
import "../estilos/alma.css";

conferirSessao();
</script>

<template>
  <CeuDaAlma />
  <template v-if="sessao.conferida">
    <Chat v-if="sessao.conta" :conta="sessao.conta" />
    <Entrada v-else />
  </template>
</template>
