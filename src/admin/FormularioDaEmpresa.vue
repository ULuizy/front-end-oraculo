<script setup>
import { computed, reactive, watch } from "vue";
import { quando } from "../formatos.js";
import BotoesDeSalvar from "./BotoesDeSalvar.vue";
import { caminhoDe, enderecoDe, falar } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { id, estado, versao, salvar } = usarFormulario();
const empresa = computed(() => estado.registro);
const campos = reactive({ nome: "", ativa: true, alma: "", anotacoes: "" });

watch(empresa, (lida) => lida && Object.assign(campos, { nome: lida.nome, ativa: lida.ativa, alma: lida.alma, anotacoes: lida.anotacoes }));
watch(versao, () => (campos.nome = ""));

const criar = async () => {
  const { id: novo } = await falar("/empresas/criar", { nome: campos.nome });
  return { id: novo, texto: `A empresa “${campos.nome.trim()}” foi adicionada com sucesso.` };
};
const mudar = async () => {
  await falar(`${caminhoDe("empresas", id)}/salvar`, campos);
  return { texto: `A empresa “${campos.nome.trim()}” foi modificada com sucesso.` };
};
</script>

<template>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>
  <form v-if="!id || empresa" class="dj-formulario" @submit.prevent="salvar($event, id ? mudar : criar)">
    <fieldset>
      <div class="dj-linha"><label for="e-nome" class="obrigatorio">Nome:</label><input id="e-nome" v-model="campos.nome" maxlength="100" autocomplete="off" required></div>
      <template v-if="empresa">
        <div class="dj-linha"><label class="dj-caixa"><input v-model="campos.ativa" type="checkbox"> Ativa</label><p class="dj-ajuda">Desativada, ninguém dela conversa com os dados. Nada é apagado.</p></div>
        <div class="dj-linha"><span class="rotulo">Criada em:</span><span>{{ quando(empresa.criada_em) }}</span></div>
        <div class="dj-linha"><span class="rotulo">Banco de dados:</span><span>{{ empresa.banco ? "Conectado" : "Ainda não conectado. Quem conecta é a própria empresa." }}</span></div>
      </template>
    </fieldset>
    <template v-if="empresa">
      <fieldset>
        <h2>Núcleo da IA</h2>
        <div class="dj-linha"><label for="e-alma" class="obrigatorio">Alma:</label><textarea id="e-alma" v-model="campos.alma" rows="16" maxlength="4000" required></textarea><p class="dj-ajuda">Quem o Oráculo é e como fala com as pessoas desta empresa. A versão anterior fica guardada no PC.</p></div>
        <div class="dj-linha"><label for="e-notas">Anotações:</label><textarea id="e-notas" v-model="campos.anotacoes" rows="8" maxlength="4000"></textarea><p class="dj-ajuda">O que ele deve saber sobre a empresa: uma por linha, começando com “- ”. Todas as pessoas dela veem.</p></div>
      </fieldset>
      <p>
        <RouterLink :to="{ path: '/admin/contas', query: { empresa: id } }">Ver as contas desta empresa ({{ empresa.contas }})</RouterLink> ·
        <RouterLink :to="{ path: '/admin/convites/novo', query: { empresa: id } }">Convidar para esta empresa</RouterLink>
      </p>
    </template>
    <BotoesDeSalvar :ocupado="estado.ocupado" :apagar="id && `${enderecoDe('empresas', id)}/apagar`" />
  </form>
</template>
