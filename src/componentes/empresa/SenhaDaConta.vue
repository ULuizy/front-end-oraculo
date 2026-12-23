<script setup>
// Gera uma senha nova e mostra uma vez. Pede um segundo clique: a senha atual deixa de valer.
import { ref } from "vue";
import { copiar } from "../../copiar.js";
import { avisar } from "../../estado/recado.js";
import BotaoComConfirmacao from "../BotaoComConfirmacao.vue";
import Icone from "../Icone.vue";

const props = defineProps({
  gerar: { type: Function, required: true }, // devolve a senha nova, ou null se falhou
  explicacao: { type: String, required: true },
  impedida: Boolean,
});

const senhaNova = ref(""); // só existe aqui, enquanto a ficha estiver aberta

async function gerarSenha() {
  senhaNova.value = (await props.gerar()) ?? "";
}

async function copiarSenha() {
  avisar(await copiar(senhaNova.value, "senha"));
}
</script>

<template>
  <div class="linha-de-campo">
    <span class="rotulo">Senha</span>
    <BotaoComConfirmacao class="gerar-senha" icone="chave" :disabled="impedida" @confirmado="gerarSenha">Gerar senha nova</BotaoComConfirmacao>
    <p class="dica">{{ explicacao }}</p>
  </div>
  <div v-if="senhaNova" class="senha-gerada">
    <code>{{ senhaNova }}</code>
    <button type="button" class="botao-vidro pequeno" @click="copiarSenha"><Icone nome="copiar" />Copiar</button>
    <p class="dica">Anote ou copie agora: ela não aparece de novo.</p>
  </div>
</template>
