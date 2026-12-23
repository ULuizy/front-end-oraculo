<script setup>
// Gera uma senha nova e mostra uma vez. Pede um segundo clique: a senha atual deixa de valer.
import { onBeforeUnmount, ref } from "vue";
import { copiar } from "../../copiar.js";
import { mudarConta } from "../../estado/administracao.js";
import { avisar } from "../../estado/recado.js";
import Icone from "../Icone.vue";

defineProps({ propria: Boolean, desativada: Boolean });

const ESPERA_DA_CONFIRMACAO = 4000; // ms
const confirmando = ref(false);
const senhaNova = ref(""); // só existe aqui, enquanto a ficha estiver aberta
let relogio;

const desistir = () => (confirmando.value = false);
onBeforeUnmount(() => clearTimeout(relogio));

async function gerar() {
  clearTimeout(relogio);
  if (!confirmando.value) {
    confirmando.value = true;
    relogio = setTimeout(desistir, ESPERA_DA_CONFIRMACAO);
    return;
  }
  desistir();
  const ficha = await mudarConta("senha");
  if (ficha) senhaNova.value = ficha.senha_nova;
}

async function copiarSenha() {
  avisar(await copiar(senhaNova.value, "senha"));
}
</script>

<template>
  <div class="linha-de-campo">
    <span class="rotulo">Senha</span>
    <button type="button" class="botao-vidro pequeno gerar-senha" :class="{ confirmando }" :disabled="propria || desativada" @click="gerar"><Icone nome="chave" />{{ confirmando ? "Clique de novo para confirmar" : "Gerar senha nova" }}</button>
    <p class="dica">{{ propria ? "A sua senha você troca no chat, no menu da sua conta (ela pede a senha atual)." : "Gera uma senha aleatória e mostra uma vez. A atual deixa de valer." }}</p>
  </div>
  <div v-if="senhaNova" class="senha-gerada">
    <code>{{ senhaNova }}</code>
    <button type="button" class="botao-vidro pequeno" @click="copiarSenha"><Icone nome="copiar" />Copiar</button>
    <p class="dica">Anote ou copie agora: ela não aparece de novo.</p>
  </div>
</template>
