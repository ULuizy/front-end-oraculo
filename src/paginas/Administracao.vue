<script setup>
// A tela do administrador. Desativar conta, criar convite e dar papel ficam só no PC.
import { computed, ref } from "vue";
import { admin, carregar } from "../estado/administracao.js";
import { avisar } from "../estado/recado.js";
import { copiar } from "../copiar.js";
import { quando } from "../formatos.js";
import FichaDaConta from "../componentes/admin/FichaDaConta.vue";
import ListaDeContas from "../componentes/admin/ListaDeContas.vue";
import Icone from "../componentes/Icone.vue";
import MolduraDeGestao from "../componentes/MolduraDeGestao.vue";

const SITUACAO_DO_CONVITE = {
  valido: { rotulo: "Válido", classe: "viva" },
  usado: { rotulo: "Usado", classe: "" },
  vencido: { rotulo: "Vencido", classe: "apagado" },
};

const vista = ref("contas");
const vistas = computed(() => [
  { nome: "contas", rotulo: "Contas", icone: "contas", total: admin.dados.contas.length },
  { nome: "convites", rotulo: "Convites", icone: "convite", total: admin.dados.convites.filter(({ situacao }) => situacao === "valido").length },
  { nome: "pc", rotulo: "Só no PC", icone: "terminal", total: 0 },
]);

async function copiarComando(comando) {
  avisar(await copiar(comando, "comando"));
}

carregar();
</script>

<template>
  <MolduraDeGestao v-model:secao="vista" titulo="Administração" sem-permissao="Área do administrador" :secoes="admin.dados ? vistas : []" :recusa="admin.recusa" :pronta="Boolean(admin.dados)">
    <ListaDeContas v-if="vista === 'contas'" />

    <section v-else-if="vista === 'convites'" class="vista">
      <header class="vista-topo">
        <h1>Convites</h1>
        <p class="dica">Os 50 mais recentes. O código não aparece: o banco guarda só uma impressão dele. Para criar: <code>usuarios.bat convite EMPRESA</code> no PC, ou o gestor na página Empresa.</p>
      </header>
      <div class="tabela-moldura vidro">
        <table class="tabela-admin">
          <thead><tr><th scope="col">Situação</th><th scope="col">Vence em</th><th scope="col">Usado por</th><th scope="col">Usado em</th></tr></thead>
          <tbody>
            <tr v-for="(convite, i) in admin.dados.convites" :key="i">
              <td><span class="selo" :class="SITUACAO_DO_CONVITE[convite.situacao].classe">{{ SITUACAO_DO_CONVITE[convite.situacao].rotulo }}</span></td>
              <td class="fraco">{{ quando(convite.expira_em) }}</td>
              <td>{{ convite.usado_por || "—" }}</td>
              <td class="fraco">{{ quando(convite.usado_em) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!admin.dados.convites.length" class="vazio">Nenhum convite criado ainda.</p>
      </div>
    </section>

    <section v-else class="vista">
      <header class="vista-topo">
        <h1>Só no PC</h1>
        <p class="dica">Por segurança, estas ações não existem na web: quem roubasse a sua sessão não conseguiria fazê-las. Rode no PC do Oráculo, na pasta do projeto.</p>
      </header>
      <ul class="comandos-do-pc">
        <li v-for="{ acao, comando } in admin.dados.so_no_pc" :key="comando" class="vidro">
          <span>{{ acao }}</span><code>{{ comando }}</code>
          <button type="button" class="botao-vidro redondo pequeno" title="Copiar comando" aria-label="Copiar comando" @click="copiarComando(comando)"><Icone nome="copiar" /></button>
        </li>
      </ul>
    </section>
    <template #ficha><FichaDaConta /></template>
  </MolduraDeGestao>
</template>
