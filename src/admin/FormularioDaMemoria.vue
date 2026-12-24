<script setup>
import { computed, reactive, watch } from "vue";
import { quando } from "../formatos.js";
import BotoesDeSalvar from "./BotoesDeSalvar.vue";
import { caminhoDe, enderecoDe, falar } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { id, estado, versao, salvar } = usarFormulario();
const memoria = computed(() => estado.registro);
const campos = reactive({ conta: "", tipo: "fato", texto: "" });
const TIPOS = { fato: "Fato (algo sobre a pessoa)", jeito: "Jeito (como ela quer que ele fale)" };

watch(memoria, (lida) => lida && Object.assign(campos, { conta: lida.conta, tipo: lida.tipo, texto: lida.texto }));
watch(versao, () => (campos.texto = ""));

const gravar = async () => {
  const { mudancas } = await (id ? falar(`${caminhoDe("memorias", id)}/salvar`, { texto: campos.texto }) : falar("/memorias/criar", campos));
  return { texto: `Pronto: ${mudancas.join(" · ")}.` };
};
</script>

<template>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
  <p v-if="memoria?.esquecida_em" class="dj-ajuda">Esquecida em {{ quando(memoria.esquecida_em) }}: fica só no histórico e não muda mais.</p>
  <form v-if="!id || memoria" class="dj-formulario" @submit.prevent="salvar($event, gravar)">
    <fieldset :disabled="Boolean(memoria?.esquecida_em)">
      <div class="dj-linha">
        <label for="m-conta" class="obrigatorio">Conta:</label>
        <input v-if="!id" id="m-conta" v-model="campos.conta" inputmode="email" placeholder="o e-mail da conta" maxlength="254" autocapitalize="none" spellcheck="false" required>
        <RouterLink v-else :to="`/admin/contas/${encodeURIComponent(memoria.conta)}`">{{ memoria.conta }}</RouterLink>
      </div>
      <div class="dj-linha">
        <label for="m-tipo">Tipo:</label>
        <select v-if="!id" id="m-tipo" v-model="campos.tipo"><option v-for="(rotulo, tipo) in TIPOS" :key="tipo" :value="tipo">{{ rotulo }}</option></select>
        <span v-else>{{ TIPOS[memoria.tipo] }}</span>
      </div>
      <div class="dj-linha">
        <label for="m-texto" class="obrigatorio">Texto:</label><textarea id="m-texto" v-model="campos.texto" rows="3" maxlength="150" required></textarea>
        <p v-if="id" class="dj-ajuda">Ao salvar, o texto antigo vai para as esquecidas. Para só esquecer, use a ação da lista.</p>
      </div>
      <div v-if="memoria" class="dj-linha"><span class="rotulo">Guardada em:</span><span>{{ quando(memoria.criada_em) }}</span></div>
    </fieldset>
    <BotoesDeSalvar v-if="!memoria?.esquecida_em" :ocupado="estado.ocupado" :apagar="id && `${enderecoDe('memorias', id)}/apagar`" />
    <div v-else class="dj-salvar"><RouterLink :to="`${enderecoDe('memorias', id)}/apagar`" class="dj-botao perigo">Apagar</RouterLink></div>
  </form>
</template>
