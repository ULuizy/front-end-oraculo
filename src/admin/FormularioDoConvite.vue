<script setup>
import { reactive } from "vue";
import { useRoute } from "vue-router";
import BotoesDeSalvar from "./BotoesDeSalvar.vue";
import { falar } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { estado, empresas, lerEmpresas, salvar } = usarFormulario();
const campos = reactive({ empresa: Number(useRoute().query.empresa) || "" });
const criar = async () => {
  const { convite } = await falar("/convites/criar", campos);
  return { texto: "Convite criado. Código:", segredo: convite };
};
lerEmpresas();
</script>

<template>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
  <form class="dj-formulario" @submit.prevent="salvar($event, criar)">
    <p class="dj-ajuda">Só para pôr mais alguém numa empresa que já existe: empresa nova se cadastra sozinha, sem convite. Na tela de entrada do chat, quem receber o código clica em “Tenho um convite” e cria uma conta <strong>Empresa</strong> da empresa escolhida. Vale uma vez, por 7 dias.</p>
    <fieldset>
      <div class="dj-linha">
        <label for="v-empresa" class="obrigatorio">Empresa:</label>
        <select id="v-empresa" v-model="campos.empresa" required><option value="" disabled>---------</option><option v-for="empresa in empresas" :key="empresa.id" :value="empresa.id">{{ empresa.nome }}</option></select>
      </div>
    </fieldset>
    <BotoesDeSalvar :ocupado="estado.ocupado" />
  </form>
</template>
