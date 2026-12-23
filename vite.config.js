import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [vue()],
  // nada embutido como data: na página, porque a política de segurança do servidor recusa
  build: { assetsInlineLimit: 0 },
  // no "npm run dev", as perguntas vão para o servidor de verdade (web.bat ligado)
  server: { proxy: { "/api": "http://127.0.0.1:8050" } },
});
