<script setup>
// A gaveta com tudo de uma conta: dados, senha, papéis, memória e apagar.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, useTemplateRef, watch } from "vue";
import { admin, apagarConta, contaAberta, fecharFicha, mudarConta } from "../../estado/administracao.js";
import { avisar } from "../../estado/recado.js";
import { inicial, quando } from "../../formatos.js";
import Icone from "../Icone.vue";
import ApagarConta from "./ApagarConta.vue";
import MemoriaDaConta from "./MemoriaDaConta.vue";
import SenhaDaConta from "./SenhaDaConta.vue";
import SituacaoDaConta from "./SituacaoDaConta.vue";

const fechar = useTemplateRef("fechar");
const campos = reactive({ nome: "", email: "" });
const conta = contaAberta;
const desativada = computed(() => Boolean(conta.value?.desativada_em));
const propria = computed(() => conta.value?.usuario === admin.dados.eu);

watch(conta, (atual) => atual && Object.assign(campos, { nome: atual.nome ?? "", email: atual.usuario }));
watch(() => admin.aberta, async (usuario, anterior) => {
  if (!usuario || anterior) return;
  await nextTick();
  fechar.value.focus();
});

async function salvar(campo, mensagem) {
  if (await mudarConta(campo, campos[campo])) avisar(mensagem);
}

const explicacaoDaSenha = computed(() => propria.value
  ? "A sua senha você troca no chat, no menu da sua conta (ela pede a senha atual)."
  : "Gera uma senha aleatória e mostra uma vez. A atual deixa de valer.");
const gerarSenha = async () => (await mudarConta("senha"))?.senha_nova;

const naoApaga = computed(() => {
  if (propria.value) return "A sua própria conta não pode ser apagada.";
  const { papeis } = conta.value;
  return papeis.length ? `Esta conta é ${papeis.join(", ")}. Tire o papel no PC antes (aba Só no PC).` : "";
});

const datasDoPapel = ({ concedido_em, revogado_em }) =>
  revogado_em ? `de ${quando(concedido_em)} até ${quando(revogado_em)}` : `desde ${quando(concedido_em)}`;

const aoTeclar = ({ key }) => key === "Escape" && fecharFicha();
onMounted(() => document.addEventListener("keydown", aoTeclar));
onBeforeUnmount(() => document.removeEventListener("keydown", aoTeclar));
</script>

<template>
  <Transition name="ficha">
    <aside v-if="conta" class="ficha" :class="{ 'so-leitura': desativada }" aria-labelledby="ficha-nome">
      <header class="ficha-topo">
        <span class="avatar-grande" aria-hidden="true">{{ inicial(conta.nome || conta.usuario) }}</span>
        <div class="ficha-quem">
          <h2 id="ficha-nome">{{ conta.nome || "Sem nome de exibição" }}</h2>
          <p class="dica">{{ conta.usuario }}</p>
          <p class="selos">
            <SituacaoDaConta :conta="conta" />
            <span v-for="papel in conta.papeis" :key="papel" class="selo papel">{{ papel }}</span>
            <span v-if="propria" class="selo">Você</span>
          </p>
        </div>
        <button ref="fechar" type="button" class="botao-vidro redondo" aria-label="Fechar" @click="fecharFicha"><Icone nome="fechar" /></button>
      </header>

      <!-- a chave limpa senha gerada e confirmações ao abrir outra conta -->
      <div :key="conta.usuario" class="ficha-rolagem">
        <p v-if="desativada" class="faixa">Conta desativada: só leitura. Ninguém entra com ela.</p>

        <section class="bloco">
          <h3>Dados</h3>
          <form class="linha-de-campo" @submit.prevent="salvar('nome', 'Nome de exibição salvo.')">
            <label for="campo-nome">Nome de exibição</label>
            <input id="campo-nome" v-model="campos.nome" class="campo" maxlength="40" required :disabled="desativada">
            <button type="submit" class="botao-vidro pequeno" :disabled="desativada">Salvar</button>
          </form>
          <form class="linha-de-campo" @submit.prevent="salvar('email', 'E-mail trocado. A memória e os papéis foram junto.')">
            <label for="campo-email">E-mail</label>
            <input id="campo-email" v-model="campos.email" class="campo" type="email" maxlength="254" autocapitalize="none" spellcheck="false" required :disabled="desativada">
            <button type="submit" class="botao-vidro pequeno" :disabled="desativada">Salvar</button>
            <p class="dica">A memória e os papéis vão junto. A pessoa precisa entrar de novo com o e-mail novo.</p>
          </form>
          <SenhaDaConta :gerar="gerarSenha" :explicacao="explicacaoDaSenha" :impedida="propria || desativada" />
          <dl class="detalhes-da-conta">
            <dt>Criada em</dt><dd>{{ quando(conta.criada_em) }}</dd>
            <template v-if="desativada"><dt>Desativada em</dt><dd>{{ quando(conta.desativada_em) }}</dd></template>
            <dt>Empresa</dt><dd>{{ conta.empresa || "nenhuma" }}</dd>
            <dt>Usuário do Windows</dt><dd>{{ conta.windows || "não vinculado" }}</dd>
          </dl>
        </section>

        <section class="bloco">
          <h3>Papéis</h3>
          <ul class="papeis">
            <li v-for="(papel, i) in admin.ficha?.papeis" :key="i" :class="{ revogado: papel.revogado_em }">
              <span class="selo" :class="papel.revogado_em ? 'apagado' : 'papel'">{{ papel.papel }}</span><span class="fraco">{{ datasDoPapel(papel) }}</span>
            </li>
            <li v-if="admin.ficha && !admin.ficha.papeis.length" class="fraco">Nenhum papel. Pessoa comum: conversa e muda só a própria conta.</li>
          </ul>
        </section>

        <MemoriaDaConta :desativada="desativada" />
        <ApagarConta :usuario="conta.usuario" :impedimento="naoApaga" @apagar="apagarConta" />
      </div>
      <p v-if="admin.erro" class="erro ficha-erro" role="alert">{{ admin.erro }}</p>
    </aside>
  </Transition>
  <div v-if="conta" class="fundo-da-ficha" @click="fecharFicha"></div>
</template>
