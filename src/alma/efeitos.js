// Os efeitos de um acontecimento: pontos de luz que voam e ondas que se abrem. Vivem um ou dois
// segundos; sem nenhum, a tela deles fica escondida e não gasta nada.

import { CORES } from "./ajustes.js";
import { brilhar, sorteio } from "./luzes.js";
import { vida } from "./vida.js";

const pontos = [];
const ondas = [];
let pincel;

export const haEfeitos = () => pontos.length + ondas.length > 0;

export function prepararEfeitos(tela) {
  pincel = tela.getContext("2d");
  tela.hidden = true;
}

/** Um anel de luz se abre a partir do núcleo. */
export function abrirOnda(cor) {
  if (vida.meio) ondas.push({ ...vida.meio, vida: 1, cor });
}

/** Luz saindo do núcleo para todos os lados. */
export function explodir(cores, quantos = 26) {
  if (!vida.meio) return;
  const { x, y } = vida.meio;
  for (let i = 0; i < quantos; i++) {
    const angulo = sorteio(0, Math.PI * 2);
    const forca = sorteio(1.2, 3.6);
    pontos.push({
      x, y, vx: Math.cos(angulo) * forca, vy: Math.sin(angulo) * forca - 0.3,
      vida: 0.85, gasto: sorteio(0.01, 0.022), r: sorteio(0.8, 2), cor: cores[i % cores.length],
    });
  }
}

/** Pontos de luz saem de um elemento e voam até o núcleo. */
export function ecoar(elemento, cor = CORES.ciano, quantos = 16) {
  const caixa = elemento.getBoundingClientRect();
  for (let i = 0; i < quantos; i++) {
    pontos.push({
      x: caixa.left + sorteio(0, caixa.width), y: caixa.top + sorteio(0, caixa.height),
      vx: sorteio(-0.3, 0.3), vy: sorteio(-0.6, 0), vida: 1, gasto: 0.012,
      r: sorteio(0.9, 2.2), cor, buscaNucleo: true, atraso: i,
    });
  }
}

export function desenharEfeitos(passo) {
  const tela = pincel.canvas;
  if (!haEfeitos()) {
    tela.hidden = true;
    return;
  }
  if (tela.hidden || tela.width !== innerWidth || tela.height !== innerHeight) {
    Object.assign(tela, { width: innerWidth, height: innerHeight, hidden: false });
  }
  pincel.clearRect(0, 0, tela.width, tela.height);
  pincel.globalCompositeOperation = "lighter";
  desenharPontos(passo);
  desenharOndas(passo);
}

function desenharPontos(passo) {
  for (let i = pontos.length - 1; i >= 0; i--) {
    const ponto = pontos[i];
    if (ponto.atraso > 0) {
      ponto.atraso -= passo;
      continue;
    }
    if (ponto.buscaNucleo && vida.meio && atrair(ponto, passo) < vida.meio.raio * 0.4) ponto.vida = 0;
    const freio = (ponto.buscaNucleo ? 0.95 : 0.975) ** passo;
    ponto.vx *= freio;
    ponto.vy *= freio;
    ponto.x += ponto.vx * passo;
    ponto.y += ponto.vy * passo;
    ponto.vida -= ponto.gasto * passo;
    if (ponto.vida <= 0) pontos.splice(i, 1);
    else brilhar(pincel, ponto.x, ponto.y, ponto.r * 1.4, ponto.vida, ponto.cor);
  }
}

function atrair(ponto, passo) {
  const dx = vida.meio.x - ponto.x;
  const dy = vida.meio.y - ponto.y;
  const distancia = Math.hypot(dx, dy) || 1;
  ponto.vx += (dx / distancia) * 0.3 * passo;
  ponto.vy += (dy / distancia) * 0.3 * passo;
  return distancia;
}

function desenharOndas(passo) {
  for (let i = ondas.length - 1; i >= 0; i--) {
    const onda = ondas[i];
    onda.vida -= 0.018 * passo;
    if (onda.vida <= 0) {
      ondas.splice(i, 1);
      continue;
    }
    const aberta = 1 - onda.vida ** 3; // abre depressa e desacelera
    pincel.strokeStyle = `rgb(${onda.cor})`;
    for (const [largura, alfa] of [[10, 0.07], [1.4, 0.5]]) { // halo e fio
      pincel.lineWidth = largura * onda.vida;
      pincel.globalAlpha = alfa * onda.vida;
      pincel.beginPath();
      pincel.arc(onda.x, onda.y, onda.raio * 0.6 + aberta * Math.max(180, onda.raio * 3.4), 0, Math.PI * 2);
      pincel.stroke();
    }
  }
}
