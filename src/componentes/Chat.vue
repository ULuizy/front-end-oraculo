<script setup>
// O chat: trilho à esquerda, topo, painel Núcleo e a conversa.
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from "vue";
import { falas, perguntar } from "../estado/conversa.js";
import { painel } from "../estado/painel.js";
import CaixaDePergunta from "./CaixaDePergunta.vue";
import FalaDoOraculo from "./FalaDoOraculo.vue";
import Icone from "./Icone.vue";
import NucleoDaAlma from "./NucleoDaAlma.vue";
import PainelNucleo from "./PainelNucleo.vue";
import TrilhoLateral from "./TrilhoLateral.vue";
import TrocaDeSenha from "./TrocaDeSenha.vue";
import "../estilos/conversa.css";

defineProps({ conta: { type: Object, required: true } });

const SUGESTOES = [
  "Que dados você consegue ver?",
  "Quantas tabelas tem o banco?",
  "O que você sabe fazer?",
  "Me ajuda a escrever uma mensagem",
];
const PERTO_DO_FIM = 90; // px

const rolagem = useTemplateRef("rolagem");
const caixa = useTemplateRef("caixa");
const trocaDeSenha = useTemplateRef("trocaDeSenha");
const trilhoAberto = ref(false);
const longeDoFim = ref(false);
const ultima = computed(() => falas.value.findLast((fala) => fala.autor === "oraculo"));

const noFim = ({ scrollHeight, scrollTop, clientHeight }) => scrollHeight - scrollTop - clientHeight < PERTO_DO_FIM;
const irAoFim = () => rolagem.value?.scrollTo({ top: rolagem.value.scrollHeight });

// só acompanha o fim se a pessoa já estava lá: quem subiu para ler não é puxado
watch(falas, async () => {
  const acompanha = noFim(rolagem.value);
  await nextTick();
  if (acompanha) irAoFim();
}, { deep: true });
watch(() => falas.value.length, irAoFim, { flush: "post" });
watch(() => painel.aberto, (aberto) => {
  trilhoAberto.value = false; // no celular, a gaveta dá lugar ao painel
  if (!aberto) caixa.value?.focar();
});
onMounted(irAoFim);
</script>

<template>
  <div class="app" :class="{ 'painel-aberto': painel.aberto, 'trilho-aberto': trilhoAberto }">
    <TrilhoLateral v-model:aberto="trilhoAberto" :conta="conta" @trocar-senha="trocaDeSenha.abrir()" />
    <div class="principal">
      <header class="topo">
        <button type="button" class="botao-vidro redondo so-celular" aria-label="Abrir menu" aria-controls="trilho" :aria-expanded="trilhoAberto" @click="trilhoAberto = true"><Icone nome="menu" /></button>
        <strong class="marca">Oráculo</strong>
        <span class="selo-leitura so-leitura" title="O Oráculo só lê os dados da empresa: nunca altera.">somente leitura</span>
        <span class="selo-leitura quem-responde" title="O modelo que responde agora. O local roda no servidor do Oráculo; um da nuvem recebe as perguntas e os dados consultados, com o token da sua empresa.">IA: {{ conta.ia }}</span>
      </header>
      <div class="corpo">
        <section class="palco">
          <div ref="rolagem" class="rolagem" @scroll.passive="longeDoFim = !noFim(rolagem)">
            <div v-if="!falas.length" class="inicio">
              <NucleoDaAlma class="grande" principal detalhado />
              <p class="saudacao">{{ conta.saudacao }}</p>
              <ul class="sugestoes">
                <li v-for="sugestao in SUGESTOES" :key="sugestao">
                  <button type="button" class="vidro luz" @click="perguntar(sugestao)">{{ sugestao }}</button>
                </li>
              </ul>
            </div>
            <ol class="conversa" aria-live="polite">
              <template v-for="fala in falas" :key="fala.id">
                <li v-if="fala.autor === 'pessoa'" class="pessoa"><div class="balao vidro">{{ fala.texto }}</div></li>
                <FalaDoOraculo v-else :fala="fala" :ultima="fala === ultima" />
              </template>
            </ol>
          </div>
          <CaixaDePergunta ref="caixa">
            <button v-show="longeDoFim" type="button" class="botao-vidro redondo ao-fim" aria-label="Voltar ao fim da conversa" @click="irAoFim"><Icone nome="descer" /></button>
          </CaixaDePergunta>
        </section>
        <PainelNucleo />
      </div>
    </div>
    <TrocaDeSenha ref="trocaDeSenha" />
  </div>
</template>
