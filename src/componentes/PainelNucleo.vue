<script setup>
// O painel ao lado da conversa: a aba Alma e a aba Memória.
import { computed, nextTick, useTemplateRef, watch } from "vue";
import { fecharPainel, lerPainel, painel } from "../estado/painel.js";
import Icone from "./Icone.vue";
import Lembranca from "./Lembranca.vue";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import TextoEmFragmentos from "./TextoEmFragmentos.vue";
import "../estilos/painel.css";

const ABAS = [["alma", "Alma"], ["memoria", "Memória"]];
const GRUPOS = [["fatos", "Fatos", "fato"], ["jeitos", "Jeitos", "jeito"]];

const elemento = useTemplateRef("elemento");
const dados = computed(() => painel.dados);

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
        <p v-if="dados" class="painel-papel">Só leitura · quem muda é o administrador</p>
      </div>
      <button type="button" class="botao-vidro redondo" aria-label="Fechar" @click="fecharPainel"><Icone nome="fechar" /></button>
    </header>

    <div class="abas" role="tablist" aria-label="Partes do núcleo">
      <button v-for="[aba, rotulo] in ABAS" :id="`aba-${aba}`" :key="aba" type="button" role="tab" :aria-controls="`parte-${aba}`" :aria-selected="painel.aba === aba" @click="painel.aba = aba"><Icone :nome="aba" />{{ rotulo }}</button>
    </div>

    <div v-if="dados" class="painel-rolagem">
      <section v-show="painel.aba === 'alma'" id="parte-alma" class="parte" role="tabpanel" aria-labelledby="aba-alma">
        <p class="parte-intro">Quem o Oráculo é e como fala com todas as pessoas de {{ dados.empresa }}.</p>
        <TextoEmFragmentos :texto="dados.alma" />
      </section>

      <section v-show="painel.aba === 'memoria'" id="parte-memoria" class="parte" role="tabpanel" aria-labelledby="aba-memoria">
        <p class="parte-intro">O que o Oráculo aprendeu com {{ dados.usuario }}. Os colegas não veem esta parte.</p>

        <div v-for="[grupo, titulo, tipo] in GRUPOS" :key="grupo">
          <h3 class="grupo-titulo">{{ titulo }} <span class="contagem">{{ dados[grupo].length }}</span></h3>
          <ul class="lembrancas">
            <Lembranca v-for="item in dados[grupo]" :key="item.id" :item="item" :tipo="tipo" />
          </ul>
          <p v-if="!dados[grupo].length" class="parte-intro">Nada guardado ainda.</p>
        </div>

        <div class="separador" aria-hidden="true"></div>
        <h3 class="grupo-titulo">Memória da empresa</h3>
        <p class="parte-intro">Anotações escritas à mão, que todas as pessoas de {{ dados.empresa }} veem.</p>
        <TextoEmFragmentos :texto="dados.anotacoes" />
      </section>
    </div>

    <p v-else-if="!painel.erro" class="painel-rolagem parte-intro" role="status">Carregando…</p>

    <div class="painel-recado">
      <p v-if="painel.erro" class="erro" role="alert">{{ painel.erro }} <button type="button" class="link" @click="lerPainel">Tentar de novo</button></p>
      <p v-else-if="painel.desatualizado" class="dica" role="status">O Oráculo aprendeu algo agora. <button type="button" class="link" @click="lerPainel">Atualizar</button></p>
    </div>
  </aside>
</template>
