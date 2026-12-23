<script setup>
// O painel ao lado da conversa: a aba Alma e a aba Memória.
import { computed, nextTick, useTemplateRef, watch } from "vue";
import { fecharPainel, mudarMemoria, mudarTexto, painel, recarregarPainel, verMemoriaDe } from "../estado/painel.js";
import Icone from "./Icone.vue";
import Lembranca from "./Lembranca.vue";
import NovaLembranca from "./NovaLembranca.vue";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import TextoEditavel from "./TextoEditavel.vue";
import "../estilos/painel.css";

const ABAS = [["alma", "Alma"], ["memoria", "Memória"]];
const GRUPOS = [["fatos", "Fatos", "fato"], ["jeitos", "Jeitos", "jeito"]];

const elemento = useTemplateRef("elemento");
const dados = computed(() => painel.dados);
const podeAlterar = computed(() => Boolean(dados.value?.pode_alterar));
const rotuloDaPessoa = ({ nome, usuario }) => (nome === usuario ? usuario : `${nome} (${usuario})`);

watch(() => painel.aberto, async (aberto) => {
  await nextTick();
  if (aberto) elemento.value.querySelector('[aria-selected="true"]').focus();
});
</script>

<template>
  <aside ref="elemento" class="painel" :data-aba="painel.aba" aria-labelledby="titulo-do-painel" :inert="!painel.aberto" @keydown.esc="fecharPainel">
    <div class="painel-membrana" aria-hidden="true"></div>
    <header class="painel-topo">
      <NucleoDaAlma class="painel-nucleo brilhante" parado />
      <div>
        <h2 id="titulo-do-painel">Núcleo</h2>
        <p v-if="dados" class="painel-papel">{{ podeAlterar ? "Administrador · pode mudar tudo; nada é apagado" : "Só leitura · quem muda é o administrador" }}</p>
      </div>
      <button type="button" class="botao-vidro redondo" aria-label="Fechar" @click="fecharPainel"><Icone nome="fechar" /></button>
    </header>

    <div class="abas" role="tablist" aria-label="Partes do núcleo">
      <button v-for="[aba, rotulo] in ABAS" :id="`aba-${aba}`" :key="aba" type="button" role="tab" :aria-controls="`parte-${aba}`" :aria-selected="painel.aba === aba" @click="painel.aba = aba"><Icone :nome="aba" />{{ rotulo }}</button>
    </div>

    <div v-if="dados" class="painel-rolagem">
      <section v-show="painel.aba === 'alma'" id="parte-alma" class="parte" role="tabpanel" aria-labelledby="aba-alma">
        <TextoEditavel :texto="dados.alma" nome="alma" :editavel="podeAlterar" :salvar="(texto) => mudarTexto('alma', texto)">
          <p class="parte-intro">Quem o Oráculo é e como fala com todas as pessoas de {{ dados.empresa }}.</p>
        </TextoEditavel>
      </section>

      <section v-show="painel.aba === 'memoria'" id="parte-memoria" class="parte" role="tabpanel" aria-labelledby="aba-memoria">
        <div v-if="podeAlterar" class="escolha-de-pessoa">
          <label for="memoria-pessoa">Memória de</label>
          <select id="memoria-pessoa" :value="dados.usuario" @change="verMemoriaDe($event.target.value)">
            <option v-for="pessoa in dados.pessoas" :key="pessoa.usuario" :value="pessoa.usuario">{{ rotuloDaPessoa(pessoa) }}</option>
          </select>
        </div>
        <p class="parte-intro">O que o Oráculo aprendeu com {{ dados.usuario }}. Os colegas não veem esta parte.</p>

        <div v-for="[grupo, titulo, tipo] in GRUPOS" :key="grupo">
          <h3 class="grupo-titulo">{{ titulo }} <span class="contagem">{{ dados[grupo].length }}</span></h3>
          <!-- a chave troca com a pessoa: a lista dela entra inteira, sem dissolver a anterior -->
          <TransitionGroup :key="dados.usuario" tag="ul" name="dissolver" class="lembrancas">
            <Lembranca v-for="item in dados[grupo]" :key="item.id" :item="item" :tipo="tipo" :editavel="podeAlterar" @mudar="mudarMemoria" />
          </TransitionGroup>
          <p v-if="!dados[grupo].length" class="parte-intro">Nada guardado ainda.</p>
        </div>
        <NovaLembranca v-if="podeAlterar" :guardar="mudarMemoria" />

        <div class="separador" aria-hidden="true"></div>
        <TextoEditavel :texto="dados.anotacoes" nome="anotações" :editavel="podeAlterar" :salvar="(texto) => mudarTexto('anotacoes', texto)">
          <h3 class="grupo-titulo">Memória da empresa</h3>
          <template #intro><p class="parte-intro">Anotações escritas à mão, que todas as pessoas de {{ dados.empresa }} veem.</p></template>
        </TextoEditavel>
      </section>
    </div>

    <p v-else-if="!painel.erro" class="painel-rolagem parte-intro" role="status">Carregando…</p>

    <div class="painel-recado">
      <p v-if="dados?.mudancas.length" class="nota memoria" role="status">{{ dados.mudancas.join("\n") }}</p>
      <p v-if="painel.erro" class="erro" role="alert">{{ painel.erro }} <button type="button" class="link" @click="recarregarPainel">Tentar de novo</button></p>
    </div>
  </aside>
</template>
