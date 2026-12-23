<script setup>
import { computed, reactive, watch } from "vue";
import BotaoComConfirmacao from "../componentes/BotaoComConfirmacao.vue";
import { quando } from "../formatos.js";
import BotoesDeSalvar from "./BotoesDeSalvar.vue";
import { anunciar, falar } from "./estado.js";
import { usarFormulario } from "./formulario.js";

const { id, estado, versao, empresas, tentar, lerEmpresas, salvar } = usarFormulario();
const conta = computed(() => estado.registro);
const campos = reactive({ email: "", empresa: "", nome: "", papel_empresa: false, ativa: true });

watch(conta, (lida) => lida && Object.assign(campos, { email: lida.usuario, nome: lida.nome ?? "", papel_empresa: lida.papel_empresa, ativa: lida.ativa }));
watch(versao, () => Object.assign(campos, { email: "", empresa: "" }));

const criar = async () => {
  const { id: novo, senha_nova } = await falar("/contas/criar", { email: campos.email, empresa: campos.empresa });
  return { id: novo, texto: `A conta “${novo}” foi criada. Senha para o primeiro acesso:`, segredo: senha_nova };
};
const mudar = async () => {
  const { email, nome, papel_empresa, ativa } = campos;
  const { id: novo } = await falar("/contas/salvar", { usuario: id, email, nome, papel_empresa, ativa });
  return { id: novo, texto: `A conta “${novo}” foi modificada com sucesso.` };
};
const gerarSenha = () => tentar(async () => {
  const { senha_nova } = await falar("/contas/senha", { usuario: id });
  anunciar("A senha antiga deixou de valer. Senha para o próximo acesso:", senha_nova);
  Object.assign(estado.registro, { senha_provisoria: true, sessao_aberta: false }); // o que foi digitado e não salvo fica
});

if (!id) lerEmpresas();
</script>

<template>
  <p v-if="estado.erro" class="dj-erro" role="alert">{{ estado.erro }}</p>

  <form v-if="!id" class="dj-formulario" @submit.prevent="salvar($event, criar)">
    <p class="dj-ajuda">Toda conta criada aqui é a conta <strong>Empresa</strong>. As dos funcionários, a própria empresa cria. O Oráculo gera uma senha que só serve para o primeiro acesso.</p>
    <fieldset>
      <div class="dj-linha"><label for="c-email" class="obrigatorio">E-mail:</label><input id="c-email" v-model="campos.email" type="email" maxlength="254" autocomplete="off" required></div>
      <div class="dj-linha">
        <label for="c-empresa" class="obrigatorio">Empresa:</label>
        <select id="c-empresa" v-model="campos.empresa" required><option value="" disabled>---------</option><option v-for="empresa in empresas" :key="empresa.id" :value="empresa.id">{{ empresa.nome }}</option></select>
        <RouterLink to="/admin/empresas/novo" class="dj-mais">Adicionar empresa</RouterLink>
      </div>
    </fieldset>
    <BotoesDeSalvar :ocupado="estado.ocupado" />
  </form>

  <form v-else-if="conta" class="dj-formulario" @submit.prevent="salvar($event, mudar)">
    <fieldset>
      <div class="dj-linha">
        <!-- as contas antigas entram com um nome simples: por isso não é type="email" -->
        <label for="c-email" class="obrigatorio">E-mail:</label><input id="c-email" v-model="campos.email" inputmode="email" maxlength="254" autocapitalize="none" spellcheck="false" autocomplete="off" required>
        <p class="dj-ajuda">A memória, os filtros e o papel vão junto. A pessoa entra de novo com o e-mail novo.</p>
      </div>
      <div class="dj-linha">
        <span class="rotulo">Senha:</span>
        <span>{{ conta.senha_provisoria ? "Provisória: a pessoa ainda não criou a dela." : "Guardada de um jeito que ninguém consegue ler." }}</span>
        <BotaoComConfirmacao icone="chave" :disabled="estado.ocupado || !conta.ativa" @confirmado="gerarSenha">Gerar senha nova</BotaoComConfirmacao>
      </div>
    </fieldset>
    <fieldset>
      <h2>Informações pessoais</h2>
      <div class="dj-linha"><label for="c-nome">Nome:</label><input id="c-nome" v-model="campos.nome" maxlength="40" autocomplete="off"></div>
      <div class="dj-linha"><span class="rotulo">Empresa:</span><span>{{ conta.empresa ?? "-" }}</span></div>
    </fieldset>
    <fieldset>
      <h2>Permissões</h2>
      <div class="dj-linha"><label class="dj-caixa"><input v-model="campos.ativa" type="checkbox"> Ativa</label><p class="dj-ajuda">Desmarque em vez de apagar: a pessoa sai na hora, e nada se perde.</p></div>
      <div class="dj-linha"><label class="dj-caixa"><input v-model="campos.papel_empresa" type="checkbox"> Conta Empresa</label><p class="dj-ajuda">Cuida dos funcionários e conecta o banco de dados da empresa dela.</p></div>
      <div class="dj-linha"><span class="rotulo">Dados que vê:</span><span>{{ conta.ve_tudo ? "Todos os da empresa" : "Só os que os filtros dela deixarem" }}</span></div>
    </fieldset>
    <fieldset>
      <h2>Datas importantes</h2>
      <div class="dj-linha"><span class="rotulo">Criada em:</span><span>{{ quando(conta.criada_em) }}</span></div>
      <div class="dj-linha"><span class="rotulo">Sessão aberta:</span><span>{{ conta.sessao_aberta ? "Sim" : "Não" }}</span></div>
    </fieldset>
    <fieldset v-if="conta.papeis.length">
      <h2>Histórico do papel Empresa</h2>
      <div class="dj-tabela">
        <table>
          <thead><tr><th scope="col">Papel</th><th scope="col">Desde</th><th scope="col">Até</th></tr></thead>
          <tbody><tr v-for="({ papel, de, ate }, i) in conta.papeis" :key="i"><td>{{ papel }}</td><td>{{ quando(de) }}</td><td>{{ ate ? quando(ate) : "hoje" }}</td></tr></tbody>
        </table>
      </div>
    </fieldset>
    <p><RouterLink :to="{ path: '/admin/memorias', query: { q: id } }">Ver as memórias desta conta ({{ conta.memorias }})</RouterLink></p>
    <BotoesDeSalvar :ocupado="estado.ocupado" :apagar="`/admin/contas/${encodeURIComponent(id)}/apagar`" />
  </form>
</template>
