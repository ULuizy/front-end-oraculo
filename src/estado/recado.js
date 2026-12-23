// Mensagem curta no rodapé, que some sozinha.

import { ref } from "vue";

const DURACAO = 2600; // ms

export const recado = ref("");
let relogio;

export function avisar(texto) {
  recado.value = texto;
  clearTimeout(relogio);
  relogio = setTimeout(() => (recado.value = ""), DURACAO);
}
