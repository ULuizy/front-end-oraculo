import { createRouter, createWebHistory } from "vue-router";
import Oraculo from "./paginas/Oraculo.vue";

export const rotas = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Oraculo, meta: { titulo: "Oráculo" } },
    // baixada só quando alguém abre; o servidor confere quem pode ver os dados
    { path: "/admin", component: () => import("./paginas/Administracao.vue"), meta: { titulo: "Oráculo · Administração" } },
    { path: "/empresa", component: () => import("./paginas/Empresa.vue"), meta: { titulo: "Oráculo · Empresa" } },
  ],
});

// a tela foi montada de novo com esta página aberta: os arquivos mudaram de nome, então recarrega
// (só vindo de outra página, para nunca ficar recarregando sem parar)
rotas.onError((_, destino, origem) => origem.matched.length && location.assign(destino.fullPath));

rotas.afterEach(({ meta }) => (document.title = meta.titulo));
