import { createApp } from "vue";
import App from "./App.vue";
import { ligarLuz } from "./luz.js";
import { rotas } from "./rotas.js";
import "./estilos/base.css";
import "./estilos/memoria.css";

ligarLuz();
createApp(App).use(rotas).mount("#app");
