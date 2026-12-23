<script setup>
// A página de confirmação: diz tudo o que some e pede o e-mail da conta. O servidor confere de novo.
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { anunciar, falar } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { secao, id, estado, tentar } = usarFormulario();
const roteador = useRouter();
const confirmacao = ref("");
const confere = computed(() => confirmacao.value.trim().toLowerCase() === id);
const voltar = `/admin/contas/${encodeURIComponent(id)}`;

const apagar = () => tentar(async () => {
  await falar("/contas/apagar", { usuario: id, confirmacao: confirmacao.value });
  await roteador.push("/admin/contas");
  anunciar(`A conta “${id}” foi apagada.`);
});
</script>

<template>
  <h1>Tem certeza?</h1>
  <p v-if="secao !== 'contas'" class="dj-erro" role="alert">Aqui não se apaga nada.</p>
  <template v-else-if="estado.registro">
    <p v-if="estado.registro.papel_empresa" class="dj-erro">Esta é uma conta Empresa. Antes de apagar, desmarque “Conta Empresa” na página dela.</p>
    <template v-else>
      <p>A conta “{{ id }}” será apagada para sempre, junto com:</p>
      <ul class="dj-resumo">
        <li>Memórias guardadas: {{ estado.registro.memorias }}, e também as já esquecidas</li>
        <li>Os filtros e o histórico de papéis dela</li>
      </ul>
      <p><strong>Não tem volta.</strong> Para só tirar o acesso, desmarque “Ativa” na página dela.</p>
      <form class="dj-formulario" @submit.prevent="apagar">
        <div class="dj-linha"><label for="confirmar">Digite o e-mail da conta:</label><input id="confirmar" v-model="confirmacao" autocomplete="off" autocapitalize="none" spellcheck="false"></div>
        <div class="dj-salvar">
          <button type="submit" class="dj-botao perigo" :disabled="!confere || estado.ocupado">Sim, tenho certeza</button>
          <RouterLink :to="voltar" class="dj-botao">Não, voltar</RouterLink>
        </div>
      </form>
    </template>
    <p v-if="estado.registro.papel_empresa"><RouterLink :to="voltar">Voltar para a conta</RouterLink></p>
  </template>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
</template>
