import { createRouter, createWebHistory } from "vue-router";
import Oraculo from "./paginas/Oraculo.vue";

const daAdministracao = (tela) => () => import("./admin/telas.js").then((telas) => telas[tela]);

export const rotas = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Oraculo, meta: { titulo: "Oráculo" } },
    // baixada só quando alguém abre; o servidor confere quem pode ver os dados
    {
      path: "/admin", component: daAdministracao("Administracao"), meta: { titulo: "Administração do Oráculo" },
      children: [
        { path: "", component: daAdministracao("Inicio") },
        { path: "senha", component: daAdministracao("SenhaDoAdministrador"), meta: { trilha: "Alterar senha" } },
        { path: ":secao", component: daAdministracao("Lista") },
        { path: ":secao/novo", component: daAdministracao("Formulario"), meta: { novo: true, trilha: "Adicionar" } },
        { path: ":secao/:id", component: daAdministracao("Formulario") },
        { path: ":secao/:id/senha", component: daAdministracao("MudarSenha"), meta: { trilha: "Mudar a senha" } },
        { path: ":secao/:id/apagar", component: daAdministracao("Apagar"), meta: { trilha: "Apagar" } },
      ],
    },
    { path: "/empresa", component: () => import("./paginas/Empresa.vue"), meta: { titulo: "Oráculo · Empresa" } },
  ],
});

// a tela foi montada de novo com esta página aberta: os arquivos mudaram de nome, então recarrega
// (só vindo de outra página, para nunca ficar recarregando sem parar)
rotas.onError((_, destino, origem) => origem.matched.length && location.assign(destino.fullPath));

rotas.afterEach(({ meta }) => (document.title = meta.titulo));
