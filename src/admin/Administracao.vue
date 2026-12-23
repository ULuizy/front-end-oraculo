<script setup>
// A moldura da administração, no formato do admin do Django: topo, trilha de onde se está, menu e conteúdo.
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { copiar } from "../copiar.js";
import { avisar } from "../estado/recado.js";
import EntradaDoAdministrador from "./EntradaDoAdministrador.vue";
import { admin, conferir, sair, secaoDe } from "./estado.js";
import MenuDasSecoes from "./MenuDasSecoes.vue";
import "../estilos/django.css";

const noEscuro = matchMedia("(prefers-color-scheme: dark)");
const TEMAS = { auto: "automático", claro: "claro", escuro: "escuro" };
const rota = useRoute();
const tema = ref(localStorage.getItem("tema-do-admin") ?? "auto");
const sistemaEscuro = ref(noEscuro.matches);
const escuro = computed(() => (tema.value === "auto" ? sistemaEscuro.value : tema.value === "escuro"));
const menuFechado = ref(localStorage.getItem("menu-do-admin") === "fechado");

const secao = computed(() => rota.params.secao && secaoDe(rota.params.secao));
const naoExiste = computed(() => rota.params.secao && !secao.value);

function trocarTema() {
  const nomes = Object.keys(TEMAS);
  tema.value = nomes[(nomes.indexOf(tema.value) + 1) % nomes.length];
  localStorage.setItem("tema-do-admin", tema.value);
}
function trocarMenu() {
  menuFechado.value = !menuFechado.value;
  localStorage.setItem("menu-do-admin", menuFechado.value ? "fechado" : "aberto");
}
const copiarSegredo = async () => avisar(await copiar(admin.mensagem.segredo, "pronto"));

useRouter().afterEach((para, de) => {
  if (para.path !== de.path) admin.mensagem = null; // uma senha gerada não fica na tela seguinte
});
noEscuro.addEventListener("change", ({ matches }) => (sistemaEscuro.value = matches));
conferir();
</script>

<template>
  <div class="dj" :class="{ escuro }">
    <EntradaDoAdministrador v-if="admin.conferido && !admin.eu" />
    <template v-else-if="admin.eu">
      <header class="dj-topo">
        <RouterLink to="/admin" class="dj-marca">Administração do Oráculo</RouterLink>
        <div class="dj-usuario">
          <span>Bem-vindo(a), <strong>{{ admin.eu.email }}</strong>.</span>
          <a href="/">Abrir o chat</a> / <RouterLink to="/admin/senha">Alterar senha</RouterLink> / <button type="button" @click="sair">Encerrar sessão</button>
          <button type="button" class="dj-tema" :title="`Tema: ${TEMAS[tema]}`" :aria-label="`Tema: ${TEMAS[tema]}. Trocar`" @click="trocarTema">◐</button>
        </div>
      </header>
      <nav v-if="rota.path !== '/admin'" class="dj-trilha" aria-label="Onde você está">
        <RouterLink to="/admin">Início</RouterLink>
        <template v-if="secao"> › <RouterLink :to="`/admin/${secao.nome}`">{{ secao.rotulo }}</RouterLink></template>
        <template v-if="rota.params.id"> › {{ rota.params.id }}</template>
        <template v-if="rota.meta.trilha"> › {{ rota.meta.trilha }}</template>
      </nav>
      <div class="dj-corpo">
        <template v-if="rota.path !== '/admin'">
          <button type="button" class="dj-dobrar" :aria-expanded="!menuFechado" aria-label="Mostrar ou esconder o menu" @click="trocarMenu">{{ menuFechado ? "»" : "«" }}</button>
          <MenuDasSecoes v-if="!menuFechado" class="dj-menu" com-busca :atual="secao?.nome" />
        </template>
        <main class="dj-conteudo">
          <div v-if="admin.mensagem" class="dj-mensagem" role="status">
            {{ admin.mensagem.texto }}
            <template v-if="admin.mensagem.segredo">
              <code>{{ admin.mensagem.segredo }}</code>
              <button type="button" class="dj-botao" @click="copiarSegredo">Copiar</button>
              <strong>Anote agora: não aparece de novo.</strong>
            </template>
          </div>
          <p v-if="naoExiste" class="dj-erro" role="alert">Essa seção não existe.</p>
          <!-- a chave refaz a página ao trocar de registro; a busca e os filtros ficam na mesma -->
          <RouterView v-else :key="rota.path" />
        </main>
      </div>
    </template>
    <p v-else class="dj-carregando" role="status">Carregando…</p>
  </div>
</template>
