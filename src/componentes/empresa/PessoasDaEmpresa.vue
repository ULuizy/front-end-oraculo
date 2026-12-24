<script setup>
// As contas da empresa e a criação das dos funcionários.
import { computed, ref } from "vue";
import { copiar } from "../../copiar.js";
import { abrirPessoa, consultar, ehGestor, empresa } from "../../estado/empresa.js";
import { avisar } from "../../estado/recado.js";
import { inicial, quando } from "../../formatos.js";
import Icone from "../Icone.vue";

defineEmits(["conectar"]);
const novo = ref("");
const codigo = ref(null); // { valor, tipo, explicacao }: a senha ou o convite só existe aqui, até sair da aba
const semAcesso = computed(() => empresa.dados.pessoas.filter((p) => p.ativa && acessoDe(p).classe === "apagado").length);

function acessoDe({ ve_tudo: tudo, filtros }) {
  if (tudo) return { rotulo: "Tudo da empresa", classe: "viva" };
  const nomes = filtros.map(({ nome, valores }) => `${nome}: ${valores.join(", ")}`);
  return nomes.length ? { rotulo: nomes.join(" · "), classe: "papel" } : { rotulo: "Nada ainda", classe: "apagado" };
}

async function mostrarCodigo(caminho, corpo, monta) {
  const resposta = await consultar(caminho, corpo);
  if (!resposta) return false;
  codigo.value = monta(resposta);
  empresa.dados = (await consultar("")) ?? empresa.dados;
  return true;
}
async function criarFuncionario() {
  const email = novo.value.trim().toLowerCase();
  if (await mostrarCodigo("/funcionario", { usuario: email }, ({ senha_nova: valor }) => ({
    valor, tipo: "senha", explicacao: `Senha de ${email}: serve só para o primeiro acesso, quando a pessoa cria a dela. Não aparece de novo. Falta dizer o que ela vê: clique nela na lista.`,
  }))) novo.value = "";
}
const convidar = () => mostrarCodigo("/convite", {}, ({ convite: valor, dias }) => ({
  valor, tipo: "convite", explicacao: `Mande este código para o funcionário: na tela de entrada, ele clica em "Tenho um convite" e escolhe a própria senha. Vale ${dias} dias, para uma pessoa, e não aparece de novo.`,
}));
async function copiarCodigo() {
  avisar(await copiar(codigo.value.valor, codigo.value.tipo));
}
</script>

<template>
  <section class="vista">
    <header class="vista-topo">
      <h1>Pessoas</h1>
      <p class="dica">Clique numa pessoa para definir o que ela vê. Funcionário novo não vê nenhum dado até você liberar.</p>
    </header>
    <p v-if="!empresa.dados.conectada" class="faixa">A sua empresa ainda não conectou um banco de dados: todos já conversam com a IA, mas ninguém consulta dados. <button type="button" class="botao-vidro pequeno" @click="$emit('conectar')">Conectar o banco</button></p>
    <form class="novo-funcionario" @submit.prevent="criarFuncionario">
      <label for="novo-funcionario">E-mail do funcionário</label>
      <input id="novo-funcionario" v-model="novo" class="campo" type="email" maxlength="254" autocomplete="off" autocapitalize="none" spellcheck="false" required>
      <button type="submit" class="botao-principal pequeno">Criar conta</button>
      <button type="button" class="botao-vidro pequeno" @click="convidar">Convidar por código</button>
    </form>
    <div v-if="codigo" class="senha-gerada">
      <code>{{ codigo.valor }}</code>
      <button type="button" class="botao-vidro pequeno" @click="copiarCodigo"><Icone nome="copiar" />Copiar</button>
      <p class="dica">{{ codigo.explicacao }}</p>
    </div>
    <p v-if="empresa.erro && !empresa.aberta" class="erro" role="alert">{{ empresa.erro }}</p>
    <p v-if="semAcesso" class="faixa">{{ semAcesso === 1 ? "Uma pessoa ainda não vê" : `${semAcesso} pessoas ainda não veem` }} nenhum dado.</p>
    <div class="tabela-moldura vidro">
      <table class="tabela-admin tabela-de-contas tabela-de-pessoas">
        <thead><tr><th scope="col">Pessoa</th><th scope="col">Papel</th><th scope="col">O que vê</th><th scope="col">Situação</th></tr></thead>
        <tbody>
          <tr v-for="pessoa in empresa.dados.pessoas" :key="pessoa.usuario" :class="{ desativada: !pessoa.ativa, aberta: pessoa.usuario === empresa.aberta }" @click="abrirPessoa(pessoa.usuario)">
            <td>
              <button type="button" class="quem">
                <span class="avatar-pequeno">{{ inicial(pessoa.nome || pessoa.usuario) }}</span>
                <span class="quem-textos"><strong>{{ pessoa.nome || pessoa.usuario }}</strong><span>{{ pessoa.usuario }}</span></span>
              </button>
            </td>
            <td><span v-if="ehGestor(pessoa)" class="selo papel">{{ pessoa.papeis.join(", ") }}</span><span v-else class="fraco">funcionário</span></td>
            <td><span class="selo selo-longo" :class="acessoDe(pessoa).classe">{{ acessoDe(pessoa).rotulo }}</span></td>
            <td><span class="selo" :class="{ apagado: !pessoa.ativa }">{{ pessoa.ativa ? "Ativa" : "Desativada" }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="empresa.dados.convites.length" class="dica">Convites ainda não usados: {{ empresa.dados.convites.length }} (o próximo vence em {{ quando(empresa.dados.convites[0]) }}).</p>
  </section>
</template>
