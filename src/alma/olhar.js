// Para onde a alma olha, e as piscadas.

import { AJUSTES } from "./ajustes.js";
import { vida } from "./vida.js";

export const ponteiro = { x: -1000, y: -1000, quando: -Infinity };
let ondeOlhaSozinho = null; // ponto que o olho escolhe quando ninguém mexe o mouse
let proximaOlhada = 0;
let fechado = 0; // 0 = aberto, 1 = fechado
let proximaPiscada = 2500;

export const olhoFechado = () => fechado;

export function anotarPonteiro({ clientX, clientY }) {
  Object.assign(ponteiro, { x: clientX, y: clientY, quando: performance.now() });
}

/** Quem digita tem a atenção dela; sem ninguém mexer o mouse, o olho passeia. */
export function paraOndeOlhar(agora) {
  const campo = vida.estado === "ouvindo" && document.getElementById("campo");
  if (campo) {
    const caixa = campo.getBoundingClientRect();
    return { x: caixa.left + Math.min(caixa.width, campo.value.length * 8), y: caixa.top + caixa.height / 2 };
  }
  if (agora - ponteiro.quando < AJUSTES.olharSozinhoApos) return ponteiro;
  if (!ondeOlhaSozinho || agora > proximaOlhada) {
    ondeOlhaSozinho = { x: Math.random() * innerWidth, y: Math.random() * innerHeight };
    proximaOlhada = agora + 900 + Math.random() * 2600;
  }
  return ondeOlhaSozinho;
}

export function piscar(agora, passo) {
  if (agora <= proximaPiscada) {
    fechado = Math.max(0, fechado - 0.25 * passo);
    return;
  }
  fechado = Math.min(1, fechado + 0.35 * passo); // fecha e abre em uns 180 ms
  if (fechado === 1) {
    const [menor, maior] = AJUSTES.piscarCada;
    proximaPiscada = agora + menor + Math.random() * (maior - menor);
  }
}
