<script setup>
// A empresa escolhe quem responde: a IA deste servidor ou a da nuvem, com o token dela.
import { computed } from "vue";
import { empresa } from "../../estado/empresa.js";
import { carregarIa, desistir, desligar, editar, escolher, ia, provedorDe, recomecar, verModelos } from "../../estado/ia.js";
import { quando } from "../../formatos.js";
import BotaoComConfirmacao from "../BotaoComConfirmacao.vue";

const atual = computed(() => ia.dados?.atual);
const provedor = computed(() => provedorDe(ia.provedor));
const tokenGuardado = computed(() => atual.value?.provedor === ia.provedor);

function escolherProvedor(tipo) {
  if (tipo === ia.provedor) return;
  Object.assign(ia, { provedor: tipo, token: "" }); // o token de um não serve para o outro
  recomecar();
}
carregarIa();
</script>

<template>
  <section class="vista">
    <header class="vista-topo">
      <h1>Inteligência artificial</h1>
      <p class="dica">Quem responde às perguntas da sua empresa. A IA local roda no servidor do Oráculo. A da nuvem usa o token da sua empresa, e o provedor cobra direto dela pelo uso.</p>
    </header>
    <p v-if="empresa.erro && !empresa.aberta" class="erro" role="alert">{{ empresa.erro }}</p>
    <p v-if="!ia.dados && ia.ocupado" class="dica">Lendo a escolha…</p>

    <template v-if="ia.dados">
      <div v-if="!ia.editando" class="vidro conexao">
        <template v-if="atual">
          <p><span class="selo viva">Na nuvem</span> desde {{ quando(atual.conectada_em) }}</p>
          <dl class="alcance">
            <dt>Provedor</dt><dd>{{ provedorDe(atual.provedor).nome }}</dd>
            <dt>Modelo</dt><dd>{{ atual.modelo }}</dd>
          </dl>
        </template>
        <template v-else>
          <p><span class="selo viva">IA local</span></p>
          <dl class="alcance"><dt>Modelo</dt><dd>{{ ia.dados.ia }}</dd></dl>
          <p class="dica">As perguntas e os dados não vão para nenhum provedor de IA.</p>
        </template>
        <div class="acoes-da-pessoa">
          <button type="button" class="botao-vidro pequeno" @click="editar">{{ atual ? "Mudar modelo ou token" : "Usar uma IA da nuvem" }}</button>
          <BotaoComConfirmacao v-if="atual" icone="lixeira" :disabled="ia.ocupado" @confirmado="desligar">Voltar para a IA local</BotaoComConfirmacao>
        </div>
      </div>

      <form v-else class="vidro conexao" @submit.prevent="ia.modelos ? escolher() : verModelos()">
        <div class="jeitos provedores" role="group" aria-label="Provedor">
          <button v-for="{ tipo, nome } in ia.dados.provedores" :key="tipo" type="button" :aria-pressed="tipo === ia.provedor" @click="escolherProvedor(tipo)"><strong>{{ nome }}</strong></button>
        </div>
        <p v-if="provedor.cuidado" class="dica cuidado">{{ provedor.cuidado }}</p>
        <label>Token da API
          <input v-model="ia.token" class="campo" type="password" maxlength="400" autocomplete="off" :placeholder="tokenGuardado ? 'em branco: o que já está guardado' : ''" :required="!tokenGuardado" @input="recomecar">
        </label>
        <p class="dica">Crie o token na <a :href="provedor.onde_criar" target="_blank" rel="noopener noreferrer">página do provedor</a>, de preferência um só para o Oráculo e com limite de gasto. Aqui ele é guardado cifrado e não aparece de novo.</p>

        <template v-if="ia.modelos">
          <label>Modelo
            <select v-model="ia.modelo" class="campo" required>
              <option value="" disabled>Escolha um modelo</option>
              <option v-for="{ id, nome } in ia.modelos" :key="id" :value="id">{{ nome }}</option>
            </select>
          </label>
          <fieldset class="filtro">
            <p>O que passa a sair do servidor do Oráculo para {{ provedor.nome }}:</p>
            <ul class="dica">
              <li>as perguntas de todas as pessoas da empresa e a conversa;</li>
              <li>os nomes das tabelas e colunas, e os dados que as consultas trouxerem;</li>
              <li>o nome, o e-mail e o que o Oráculo aprendeu com quem pergunta.</li>
            </ul>
            <p class="dica">O provedor pode guardar isso por um tempo, conforme as regras dele. A senha do banco nunca vai.</p>
            <label class="escolha"><input v-model="ia.ciente" type="checkbox" required>Entendi e autorizo pela empresa</label>
          </fieldset>
        </template>

        <div class="acoes-da-pessoa">
          <button v-if="ia.modelos" type="submit" class="botao-principal pequeno" :disabled="ia.ocupado || !ia.modelo || !ia.ciente">{{ ia.ocupado ? "Testando o modelo…" : "Usar este modelo" }}</button>
          <button v-else type="submit" class="botao-principal pequeno" :disabled="ia.ocupado">{{ ia.ocupado ? "Buscando…" : "Ver modelos disponíveis" }}</button>
          <button type="button" class="botao-vidro pequeno" @click="desistir">Cancelar</button>
        </div>
      </form>
    </template>
  </section>
</template>
