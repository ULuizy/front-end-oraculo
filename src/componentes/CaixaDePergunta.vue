<script setup>
// A caixa de pergunta e o menu de comandos com "/".
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { ecoar, mudarEstado } from "../alma/alma.js";
import { alternarQuieto, parar, perguntar, quieto, respondendo } from "../estado/conversa.js";
import { abrirPainel } from "../estado/painel.js";
import Icone from "./Icone.vue";

// os que têm "acao" a tela resolve sozinha; os outros vão ao servidor como texto
const COMANDOS = [
  { nome: "/web", descricao: "pesquisar na internet" },
  { nome: "/usuario", descricao: "mudar nome, e-mail ou senha de uma conta" },
  { nome: "/alma", descricao: "abrir a alma do Oráculo", acao: () => abrirPainel("alma") },
  { nome: "/memoria", descricao: "abrir a memória", acao: () => abrirPainel("memoria") },
  { nome: "/quieto", descricao: "esconder ou mostrar etapas e detalhes técnicos", acao: alternarQuieto },
];
const ESPERA_DO_SILENCIO = 2500; // ms sem digitar até a alma parar de prestar atenção

const caixa = useTemplateRef("caixa");
const campo = useTemplateRef("campo");
const texto = ref("");
const onda = ref(0); // cada envio desenha uma onda nova em volta da caixa

// ---------- menu de comandos ----------

const menuFechado = ref(false); // a pessoa apertou Esc ou saiu da caixa
const escolhido = ref(0);
const opcoes = computed(() => {
  const digitado = texto.value.toLowerCase();
  if (menuFechado.value || !/^\/\S*$/.test(digitado)) return [];
  return COMANDOS.filter(({ nome }) => nome.startsWith(digitado));
});
watch(opcoes, ({ length }) => (escolhido.value = Math.min(escolhido.value, Math.max(length - 1, 0))));

function usar({ nome, acao }) {
  texto.value = acao ? "" : `${nome} `;
  acao?.();
}

/** Devolve true se a tecla era do menu. */
function navegar(tecla) {
  const total = opcoes.value.length;
  if (!total) return false;
  if (tecla === "ArrowDown") escolhido.value = (escolhido.value + 1) % total;
  else if (tecla === "ArrowUp") escolhido.value = (escolhido.value - 1 + total) % total;
  else if (tecla === "Enter" || tecla === "Tab") usar(opcoes.value[escolhido.value]);
  else if (tecla === "Escape") menuFechado.value = true;
  else return false;
  return true;
}

// ---------- digitar e enviar ----------

let silencio;
onBeforeUnmount(() => clearTimeout(silencio));

function aoDigitar() {
  menuFechado.value = false;
  if (respondendo.value) return;
  mudarEstado(texto.value.trim() ? "ouvindo" : "repouso"); // a alma presta atenção em quem digita
  clearTimeout(silencio);
  silencio = setTimeout(() => !respondendo.value && mudarEstado("repouso"), ESPERA_DO_SILENCIO);
}

function aoTeclar(evento) {
  if (navegar(evento.key)) return evento.preventDefault();
  // no celular, Enter quebra a linha; o envio é pelo botão
  if (evento.key !== "Enter" || evento.shiftKey || evento.isComposing || !matchMedia("(pointer: fine)").matches) return;
  evento.preventDefault();
  if (!respondendo.value) enviar();
}

function enviar() {
  const pergunta = texto.value.trim();
  if (!pergunta) return;
  const comando = COMANDOS.find(({ nome, acao }) => acao && nome === pergunta.toLowerCase());
  if (comando) return usar(comando);
  texto.value = "";
  onda.value++;
  ecoar(caixa.value); // a luz vai da caixa até a alma
  perguntar(pergunta);
}

// a caixa cresce com o texto
watch(texto, async () => {
  await nextTick();
  campo.value.style.height = "auto";
  campo.value.style.height = `${campo.value.scrollHeight}px`;
});

const focar = () => campo.value.focus();
onMounted(focar);
defineExpose({ focar });
</script>

<template>
  <div class="base">
    <slot />
    <ul v-if="opcoes.length" id="menu-de-comandos" class="menu-de-comandos vidro" role="listbox" aria-label="Comandos">
      <!-- pointerdown.prevent: o campo não perde o foco -->
      <li v-for="(comando, i) in opcoes" :id="`comando-${i}`" :key="comando.nome" role="option" :aria-selected="i === escolhido" @pointerdown.prevent="usar(comando)">
        <b>{{ comando.nome }}</b><span>{{ comando.descricao }}</span>
      </li>
    </ul>
    <form ref="caixa" class="caixa vidro luz" @submit.prevent="respondendo ? parar() : enviar()">
      <span v-if="onda" :key="onda" class="onda" aria-hidden="true"></span>
      <textarea id="campo" ref="campo" v-model="texto" rows="1" maxlength="2000" placeholder="Pergunte algo ou digite /" aria-label="Sua pergunta"
        role="combobox" aria-autocomplete="list" aria-controls="menu-de-comandos" :aria-expanded="opcoes.length > 0" :aria-activedescendant="opcoes.length ? `comando-${escolhido}` : undefined"
        @input="aoDigitar" @keydown="aoTeclar" @blur="menuFechado = true"></textarea>
      <button type="submit" class="botao-luz" :class="{ parar: respondendo }" :aria-label="respondendo ? 'Parar resposta' : 'Enviar'"><Icone :nome="respondendo ? 'parar' : 'enviar'" /></button>
    </form>
    <p class="rodape">O Oráculo pode errar. Confira números importantes na consulta.<span v-if="quieto" class="aviso-quieto"> · modo quieto</span></p>
  </div>
</template>
