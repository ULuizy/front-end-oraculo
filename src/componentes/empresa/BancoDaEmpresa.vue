<script setup>
// A empresa conecta o próprio banco, direto ou pelo Conector: preenche, testa, escolhe os schemas e pronto.
import { computed, ref, watch } from "vue";
import { copiar } from "../../copiar.js";
import { lerEndereco } from "../../endereco.js";
import { banco, carregarBanco, comecar, conectar, desconectar, desistir, editar, testar, tipoDe, verIp } from "../../estado/banco.js";
import { empresa } from "../../estado/empresa.js";
import { avisar } from "../../estado/recado.js";
import { quando } from "../../formatos.js";
import BotaoComConfirmacao from "../BotaoComConfirmacao.vue";
import Icone from "../Icone.vue";
import CamposDoConector from "./CamposDoConector.vue";

const JEITOS = [
  { peloConector: false, nome: "Conexão direta", quando: "O banco aceita conexão de fora: Supabase, AWS, Azure, Neon…" },
  { peloConector: true, nome: "Conector", quando: "O banco é fechado, dentro de um servidor. Um programa pequeno roda ao lado dele." },
];

const colado = ref("");
const naoEntendi = ref(false);
const conexao = computed(() => banco.dados?.conexao);
const tipo = computed(() => tipoDe(banco.campos.tipo));
const peloConector = computed(() => tipo.value.pelo_conector);
const tiposDesteJeito = computed(() => banco.dados.tipos.filter((item) => item.pelo_conector === peloConector.value));
const conectadoPeloConector = computed(() => conexao.value && tipoDe(conexao.value.tipo).pelo_conector);
const senhaGuardada = computed(() => conexao.value && ["tipo", "host", "porta", "usuario"].every((campo) => conexao.value[campo] === banco.campos[campo]));

function lerColado() {
  const campos = lerEndereco(colado.value);
  naoEntendi.value = Boolean(colado.value.trim()) && !campos;
  if (!campos) return;
  Object.assign(banco.campos, campos, { porta: campos.porta ?? tipoDe(campos.tipo).porta });
  colado.value = ""; // a senha não fica à mostra
}
/** Troca de jeito: o que foi digitado para um não serve para o outro. */
function escolherJeito(novo) {
  if (novo !== peloConector.value) comecar(banco.dados.tipos.find((item) => item.pelo_conector === novo).tipo);
}
async function lerCertificado({ target }) {
  banco.campos.certificado = (await target.files[0]?.text()) ?? "";
}
const copiarTexto = async (texto, rotulo) => avisar(await copiar(texto, rotulo));

watch(() => ({ ...banco.campos }), () => (banco.schemas = null)); // o teste valia para os campos de antes
carregarBanco();
</script>

<template>
  <section class="vista">
    <header class="vista-topo">
      <h1>Banco de dados</h1>
      <p class="dica">O Oráculo só lê, sempre com conexão cifrada (SSL), e só a sua empresa usa este banco. Sem banco conectado, todos continuam conversando normalmente com a IA.</p>
    </header>
    <p v-if="empresa.erro && !empresa.aberta" class="erro" role="alert">{{ empresa.erro }}</p>
    <p v-if="!banco.dados && banco.ocupado" class="dica">Lendo a conexão…</p>

    <template v-if="banco.dados">
      <div v-if="conexao && !banco.editando" class="vidro conexao">
        <p><span class="selo viva">Conectado</span> desde {{ quando(conexao.conectada_em) }}</p>
        <dl class="alcance">
          <dt>Banco</dt><dd>{{ conexao.nome_do_tipo }}{{ conexao.banco && ` · ${conexao.banco}` }}</dd>
          <template v-if="conectadoPeloConector"><dt>Endereço do Conector</dt><dd>{{ conexao.host }}</dd></template>
          <template v-else><dt>Servidor</dt><dd>{{ conexao.host }}:{{ conexao.porta }}</dd><dt>Usuário</dt><dd>{{ conexao.usuario }}</dd></template>
          <dt>Schemas que a IA lê</dt><dd>{{ conexao.schemas.join(", ") }}</dd>
        </dl>
        <div class="acoes-da-pessoa">
          <button type="button" class="botao-vidro pequeno" @click="editar">Mudar conexão ou schemas</button>
          <BotaoComConfirmacao icone="lixeira" :disabled="banco.ocupado" @confirmado="desconectar">Desconectar</BotaoComConfirmacao>
        </div>
      </div>

      <form v-else class="vidro conexao" @submit.prevent="banco.schemas ? conectar() : testar()">
        <div class="jeitos" role="group" aria-label="Como conectar">
          <button v-for="jeito in JEITOS" :key="jeito.nome" type="button" :aria-pressed="jeito.peloConector === peloConector" @click="escolherJeito(jeito.peloConector)"><strong>{{ jeito.nome }}</strong><span>{{ jeito.quando }}</span></button>
        </div>
        <CamposDoConector v-if="peloConector" :tipos="tiposDesteJeito" :chave-guardada="Boolean(senhaGuardada)" />
        <template v-else>
          <label>Cole o endereço de conexão que o provedor mostra
            <input v-model="colado" class="campo" type="password" autocomplete="off" placeholder="postgresql://usuario:senha@servidor/banco" @input="lerColado">
          </label>
          <p v-if="naoEntendi" class="erro">Não reconheci esse endereço. Preencha os campos abaixo.</p>
          <p v-else class="dica">Ele preenche os campos abaixo sozinho. Se preferir, preencha à mão.</p>
          <div class="campos-do-banco">
            <label>Tipo
              <select v-model="banco.campos.tipo" class="campo" @change="banco.campos.porta = tipo.porta">
                <option v-for="item in tiposDesteJeito" :key="item.tipo" :value="item.tipo">{{ item.nome }}</option>
              </select>
            </label>
            <label>Porta<input v-model.number="banco.campos.porta" class="campo" type="number" min="1" max="65535" required></label>
            <label class="largo">Servidor<input v-model="banco.campos.host" class="campo" maxlength="253" autocapitalize="none" spellcheck="false" placeholder="banco.provedor.com" required></label>
            <label class="largo">Nome do banco{{ tipo.banco_opcional ? " (opcional: aqui, cada banco é um schema)" : "" }}<input v-model="banco.campos.banco" class="campo" maxlength="128" autocapitalize="none" spellcheck="false" :required="!tipo.banco_opcional"></label>
            <label>Usuário<input v-model="banco.campos.usuario" class="campo" maxlength="128" autocomplete="off" autocapitalize="none" spellcheck="false" required></label>
            <label>Senha<input v-model="banco.campos.senha" class="campo" type="password" maxlength="1000" autocomplete="new-password" :placeholder="senhaGuardada ? 'em branco: a que já está guardada' : ''" :required="!senhaGuardada"></label>
            <label class="largo">Certificado do provedor (só se ele pedir: AWS e Supabase, por exemplo)<input class="campo arquivo" type="file" accept=".pem,.crt,.cer" @change="lerCertificado"></label>
          </div>
        </template>

        <fieldset v-if="banco.schemas" class="filtro">
          <p><span class="selo viva">Conexão testada</span> Escolha o que a IA pode ler:</p>
          <label v-for="{ nome, tabelas } in banco.schemas" :key="nome" class="escolha">
            <input v-model="banco.escolhidos" type="checkbox" :value="nome">{{ nome }} <span class="fraco">{{ tabelas === 1 ? "1 tabela" : `${tabelas} tabelas` }}</span>
          </label>
        </fieldset>

        <div class="acoes-da-pessoa">
          <button v-if="banco.schemas" type="submit" class="botao-principal pequeno" :disabled="banco.ocupado || !banco.escolhidos.length">{{ banco.ocupado ? "Conectando…" : "Conectar" }}</button>
          <button v-else type="submit" class="botao-principal pequeno" :disabled="banco.ocupado">{{ banco.ocupado ? "Testando…" : "Testar conexão" }}</button>
          <button v-if="conexao" type="button" class="botao-vidro pequeno" @click="desistir">Cancelar</button>
        </div>
      </form>

      <details v-if="!(banco.editando ? peloConector : conectadoPeloConector)" class="ajuda-do-banco">
        <summary>Liberar só o IP do Oráculo no provedor</summary>
        <p class="dica">No painel do provedor, procure "IPs permitidos", "Network access" ou "Firewall" e deixe só o IP do Oráculo e os que a sua empresa já usa. Quem faz esse bloqueio é o provedor.</p>
        <div v-if="banco.ip" class="senha-gerada">
          <code>{{ banco.ip.ip }}</code>
          <button type="button" class="botao-vidro pequeno" @click="copiarTexto(banco.ip.ip, 'IP')"><Icone nome="copiar" />Copiar</button>
          <p v-if="!banco.ip.fixo" class="dica">Este IP pode mudar. Se a conexão parar de funcionar, confira aqui de novo.</p>
        </div>
        <button v-else type="button" class="botao-vidro pequeno" :disabled="banco.ocupado" @click="verIp">Mostrar o IP do Oráculo</button>
      </details>
      <details v-if="banco.editando" class="ajuda-do-banco">
        <summary>Criar um usuário que só lê ({{ tipo.nome }})</summary>
        <p class="dica">O Oráculo recusa usuário que possa escrever. Rode isto no seu banco, trocando a senha e os nomes:</p>
        <pre>{{ tipo.como_criar_leitor }}</pre>
        <button type="button" class="botao-vidro pequeno" @click="copiarTexto(tipo.como_criar_leitor, 'comando')"><Icone nome="copiar" />Copiar</button>
      </details>
    </template>
  </section>
</template>
