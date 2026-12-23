<script setup>
// A gaveta de uma pessoa: dados, o que ela vê, papel e situação. A memória dela não aparece aqui.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, useTemplateRef, watch } from "vue";
import { apagarPessoa, ehGestor, empresa, fecharPessoa, gerarSenha, mudar, mudarEmail, paraEditar, paraEnviar, pessoaAberta as pessoa } from "../../estado/empresa.js";
import { inicial, quando } from "../../formatos.js";
import ApagarConta from "../admin/ApagarConta.vue";
import SenhaDaConta from "../admin/SenhaDaConta.vue";
import BotaoComConfirmacao from "../BotaoComConfirmacao.vue";
import Icone from "../Icone.vue";
import FiltrosDaPessoa from "./FiltrosDaPessoa.vue";

const fechar = useTemplateRef("fechar");
const campos = reactive({ nome: "", email: "", tudo: false, filtros: [] });
const propria = computed(() => pessoa.value.usuario === empresa.dados.eu);
const doOraculo = computed(() => pessoa.value.papeis.includes("administrador") && !propria.value);
const parada = computed(() => !pessoa.value.ativa || doOraculo.value);

watch(pessoa, (atual) => atual && Object.assign(campos, {
  nome: atual.nome ?? "", email: atual.usuario, tudo: atual.ve_tudo, filtros: paraEditar(atual.filtros),
}));
watch(() => empresa.aberta, async (usuario, anterior) => {
  if (!usuario || anterior) return;
  await nextTick();
  fechar.value.focus();
});

const salvarAcesso = () => mudar("/acesso", {
  usuario: empresa.aberta, ve_tudo: campos.tudo, filtros: campos.tudo ? [] : paraEnviar(campos.filtros),
}, "Acesso salvo. A conversa aberta da pessoa recomeça.");
const salvarNome = () => mudar("/mudar", { usuario: empresa.aberta, campo: "nome", valor: campos.nome }, "Nome salvo.");
const trocarPapel = () => mudar("/gestor", { usuario: empresa.aberta, ligar: !ehGestor(pessoa.value) }, "Papel trocado.");
const trocarSituacao = () => mudar("/situacao", { usuario: empresa.aberta, ligar: !pessoa.value.ativa }, "Pronto.");

const aoTeclar = ({ key }) => key === "Escape" && fecharPessoa();
onMounted(() => document.addEventListener("keydown", aoTeclar));
onBeforeUnmount(() => document.removeEventListener("keydown", aoTeclar));
</script>

<template>
  <Transition name="ficha">
    <aside v-if="pessoa" class="ficha" :class="{ 'so-leitura': !pessoa.ativa }" aria-labelledby="pessoa-nome">
      <header class="ficha-topo">
        <span class="avatar-grande" aria-hidden="true">{{ inicial(pessoa.nome || pessoa.usuario) }}</span>
        <div class="ficha-quem">
          <h2 id="pessoa-nome">{{ pessoa.nome || "Sem nome de exibição" }}</h2>
          <p class="dica">{{ pessoa.usuario }} · desde {{ quando(pessoa.criada_em) }}</p>
        </div>
        <button ref="fechar" type="button" class="botao-vidro redondo" aria-label="Fechar" @click="fecharPessoa"><Icone nome="fechar" /></button>
      </header>
      <div :key="pessoa.usuario" class="ficha-rolagem">
        <p v-if="doOraculo" class="faixa">Esta é a conta do administrador do Oráculo: a empresa não a altera.</p>
        <p v-else-if="!pessoa.ativa" class="faixa">Conta desativada: ninguém entra com ela.</p>

        <form class="bloco" @submit.prevent="salvarAcesso">
          <h3>O que esta pessoa vê</h3>
          <label class="escolha"><input v-model="campos.tudo" type="radio" name="alcance" :value="true" :disabled="parada"><span>Todos os dados da empresa</span></label>
          <label class="escolha"><input v-model="campos.tudo" type="radio" name="alcance" :value="false" :disabled="parada"><span>Só a parte que os filtros dela deixarem</span></label>
          <FiltrosDaPessoa v-if="!campos.tudo && empresa.dados.conectada" v-model="campos.filtros" :impedida="parada" />
          <button type="submit" class="botao-principal pequeno ao-inicio" :disabled="parada">Salvar o que ela vê</button>
        </form>

        <section class="bloco">
          <h3>Dados</h3>
          <form class="linha-de-campo" @submit.prevent="salvarNome">
            <label for="pessoa-campo-nome">Nome de exibição</label>
            <input id="pessoa-campo-nome" v-model="campos.nome" class="campo" maxlength="40" required :disabled="parada">
            <button type="submit" class="botao-vidro pequeno" :disabled="parada">Salvar</button>
          </form>
          <form class="linha-de-campo" @submit.prevent="mudarEmail(campos.email)">
            <label for="pessoa-campo-email">E-mail</label>
            <input id="pessoa-campo-email" v-model="campos.email" class="campo" type="email" maxlength="254" autocapitalize="none" spellcheck="false" required :disabled="parada">
            <button type="submit" class="botao-vidro pequeno" :disabled="parada">Salvar</button>
          </form>
          <SenhaDaConta v-if="!propria" :gerar="gerarSenha" :impedida="parada || ehGestor(pessoa)" :explicacao="ehGestor(pessoa) ? 'Esta conta também é Empresa. Tire esse papel antes de gerar a senha.' : 'Serve só para a pessoa entrar e criar a dela. Ela é avisada de que foi você quem gerou.'" />
        </section>

        <section v-if="!propria && !doOraculo" class="bloco">
          <h3>Papel e situação</h3>
          <div class="acoes-da-pessoa">
            <BotaoComConfirmacao v-if="pessoa.ativa" icone="admin" @confirmado="trocarPapel">{{ ehGestor(pessoa) ? "Tirar o papel Empresa" : "Dar o papel Empresa" }}</BotaoComConfirmacao>
            <BotaoComConfirmacao :icone="pessoa.ativa ? 'sair' : 'confirmar'" @confirmado="trocarSituacao">{{ pessoa.ativa ? "Desativar conta" : "Reativar conta" }}</BotaoComConfirmacao>
          </div>
          <p class="dica">O papel Empresa dá os mesmos poderes que você tem aqui: cuidar das contas e do que cada um vê. Desativar tira a pessoa na hora e não apaga nada.</p>
        </section>
        <ApagarConta v-if="!propria && !doOraculo" :usuario="pessoa.usuario" :impedimento="ehGestor(pessoa) ? 'Esta conta também é Empresa. Tire esse papel antes de apagar.' : ''" @apagar="apagarPessoa" />
      </div>
      <p v-if="empresa.erro" class="erro ficha-erro" role="alert">{{ empresa.erro }}</p>
    </aside>
  </Transition>
  <div v-if="pessoa" class="fundo-da-ficha" @click="fecharPessoa"></div>
</template>
