<script setup>
// Os números e a tabela de contas, com busca, filtros e ordem.
import { computed, reactive, ref } from "vue";
import { abrirFicha, admin, ehAdministrador } from "../../estado/administracao.js";
import { inicial, quando } from "../../formatos.js";
import Icone from "../Icone.vue";
import SituacaoDaConta from "./SituacaoDaConta.vue";

const FILTROS = [
  { rotulo: "Todas", passa: () => true },
  { rotulo: "Ativas", passa: (conta) => !conta.desativada_em },
  { rotulo: "Administradores", passa: ehAdministrador },
  { rotulo: "Desativadas", passa: (conta) => Boolean(conta.desativada_em) },
];
const COLUNAS = [
  { rotulo: "Conta", campo: "usuario" },
  { rotulo: "Papéis" },
  { rotulo: "Memória", campo: "memorias", classe: "numero" },
  { rotulo: "Criada em", campo: "criada_em" },
  { rotulo: "Situação" },
];

const busca = ref("");
const filtro = ref(FILTROS[0]);
const ordem = reactive({ campo: "usuario", subindo: true });
const minusculas = (texto) => texto.trim().toLocaleLowerCase("pt-BR");

const resumo = computed(() => {
  const ativas = admin.dados.contas.filter((conta) => !conta.desativada_em);
  return [
    ["Contas ativas", ativas.length],
    ["Administradores", ativas.filter(ehAdministrador).length],
    ["Com sessão aberta", admin.dados.com_sessao.length],
    ["Lembranças guardadas", ativas.reduce((soma, conta) => soma + conta.memorias, 0)],
  ];
});

const contas = computed(() => admin.dados.contas
  .filter(filtro.value.passa)
  .filter(({ usuario, nome }) => minusculas(`${usuario} ${nome ?? ""}`).includes(minusculas(busca.value)))
  .sort((a, b) => (ordem.subindo ? 1 : -1) * comparar(a[ordem.campo], b[ordem.campo])));

function comparar(x, y) {
  return typeof x === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "pt-BR");
}

function ordenar(campo) {
  const subindo = ordem.campo === campo ? !ordem.subindo : campo === "usuario";
  Object.assign(ordem, { campo, subindo });
}

function sentido(campo) {
  if (!campo) return undefined;
  if (campo !== ordem.campo) return "none";
  return ordem.subindo ? "ascending" : "descending";
}
</script>

<template>
  <section class="vista">
    <header class="vista-topo">
      <h1>Contas</h1>
      <p class="dica">Clique numa conta para ver tudo, editar ou apagar.</p>
    </header>
    <ul class="resumo">
      <li v-for="[rotulo, valor] in resumo" :key="rotulo" class="vidro luz"><strong>{{ valor }}</strong><span>{{ rotulo }}</span></li>
    </ul>
    <div class="barra">
      <label class="busca">
        <Icone nome="busca" />
        <span class="visualmente-escondido">Buscar</span>
        <input v-model="busca" type="search" placeholder="Buscar por e-mail ou nome" autocomplete="off" spellcheck="false">
      </label>
      <div class="filtros" role="group" aria-label="Filtrar">
        <button v-for="opcao in FILTROS" :key="opcao.rotulo" type="button" :aria-pressed="opcao.rotulo === filtro.rotulo" @click="filtro = opcao">{{ opcao.rotulo }}</button>
      </div>
    </div>
    <div class="tabela-moldura vidro">
      <table class="tabela-admin tabela-de-contas">
        <thead>
          <tr>
            <th v-for="{ rotulo, campo, classe } in COLUNAS" :key="rotulo" scope="col" :class="classe" :aria-sort="sentido(campo)">
              <button v-if="campo" type="button" @click="ordenar(campo)">{{ rotulo }}<Icone nome="ordem" /></button>
              <template v-else>{{ rotulo }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <!-- o botão (teclado) também chega ao clique da linha -->
          <tr v-for="conta in contas" :key="conta.usuario" :class="{ desativada: conta.desativada_em, aberta: conta.usuario === admin.aberta }" @click="abrirFicha(conta.usuario)">
            <td>
              <button type="button" class="quem">
                <span class="avatar-pequeno">{{ inicial(conta.nome || conta.usuario) }}</span>
                <span class="quem-textos"><strong>{{ conta.nome || conta.usuario }}</strong><span>{{ conta.usuario }}</span></span>
              </button>
            </td>
            <td><span v-for="papel in conta.papeis" :key="papel" class="selo papel">{{ papel }}</span><span v-if="!conta.papeis.length" class="fraco">—</span></td>
            <td class="numero">{{ conta.memorias }}<small v-if="conta.esquecidas" class="fraco">+{{ conta.esquecidas }} {{ conta.esquecidas === 1 ? "esquecida" : "esquecidas" }}</small></td>
            <td class="fraco">{{ quando(conta.criada_em) }}</td>
            <td><SituacaoDaConta :conta="conta" /></td>
          </tr>
        </tbody>
      </table>
      <p v-if="!contas.length" class="vazio">Nenhuma conta com esse filtro.</p>
    </div>
  </section>
</template>
