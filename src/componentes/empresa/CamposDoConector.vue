<script setup>
// Pelo Conector: baixar o programa, criar a chave e dizer o endereço dele.
import { ref } from "vue";
import { copiar } from "../../copiar.js";
import { banco } from "../../estado/banco.js";
import { avisar } from "../../estado/recado.js";
import Icone from "../Icone.vue";

defineProps({ tipos: Array, chaveGuardada: Boolean });
const chaveNova = ref("");

/** Criada aqui, no navegador: 32 bytes ao acaso. O servidor só a recebe ao testar. */
function criarChave() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  chaveNova.value = btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  banco.campos.senha = chaveNova.value;
}
const copiarChave = async () => avisar(await copiar(chaveNova.value, "chave"));
</script>

<template>
  <ol class="passos">
    <li>
      <p><strong>Baixe o Conector</strong> e entregue a quem cuida do servidor do banco. O passo a passo está no arquivo LEIA-ME, dentro dele.</p>
      <a class="botao-vidro pequeno" href="/api/empresa/banco/conector.zip" download="oraculo-conector.zip"><Icone nome="descer" />Baixar o Conector</a>
    </li>
    <li>
      <p><strong>Crie a chave</strong> e entregue junto: ela vai no arquivo <code>.env</code> do Conector. Se já tem uma, cole abaixo.</p>
      <div v-if="chaveNova" class="senha-gerada">
        <code>{{ chaveNova }}</code>
        <button type="button" class="botao-vidro pequeno" @click="copiarChave"><Icone nome="copiar" />Copiar</button>
        <p class="dica">Copie agora: ela não aparece de novo. Quem tem a chave consegue ler o que o Conector lê.</p>
      </div>
      <button v-else type="button" class="botao-vidro pequeno" @click="criarChave"><Icone nome="chave" />Criar chave</button>
      <label>Chave<input v-model="banco.campos.senha" class="campo" type="password" maxlength="200" autocomplete="off" :placeholder="chaveGuardada ? 'em branco: a que já está guardada' : ''" :required="!chaveGuardada"></label>
    </li>
    <li>
      <p><strong>Depois de instalado</strong>, diga qual é o banco e cole o endereço do Conector. Aberto no navegador, deve dizer que o Conector está ligado.</p>
      <label>Banco
        <select v-model="banco.campos.tipo" class="campo"><option v-for="item in tipos" :key="item.tipo" :value="item.tipo">{{ item.nome }}</option></select>
      </label>
      <label>Endereço do Conector<input v-model="banco.campos.host" class="campo" inputmode="url" maxlength="400" autocapitalize="none" spellcheck="false" placeholder="https://seusite.com/oraculo-conector" required></label>
    </li>
  </ol>
</template>
