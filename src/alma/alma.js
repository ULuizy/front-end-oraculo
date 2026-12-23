// A alma do Oráculo. Um só laço de animação move tudo, para a respiração mudar de ritmo sem
// saltos. O resto da tela usa só o que este arquivo exporta.

import { AJUSTES, CORES, ESTADOS } from "./ajustes.js";
import { abrirOnda, desenharEfeitos, ecoar, explodir, haEfeitos, prepararEfeitos } from "./efeitos.js";
import { medirEstrelas, moverEstrelas, prepararEstrelas } from "./estrelas.js";
import { medirNevoa, moverNevoa, prepararNevoa } from "./nevoa.js";
import { moverNucleos } from "./nucleo.js";
import { anotarPonteiro, paraOndeOlhar, piscar } from "./olhar.js";
import { vida, viver } from "./vida.js";

export { ecoar } from "./efeitos.js";

const DURACAO_DO_CLARAO = 1800; // ms de luz dourada quando a memória muda
const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
// movimento reduzido: tudo mais lento, nunca congelado (parecia travado; pedido do usuário)
const calma = () => (reduzido.matches ? AJUSTES.calmaReduzida : 1);
const ESPERA_DO_TAMANHO = 200; // ms parado até redesenhar o céu; antes disso ele só estica
let anterior = 0;
let relogio = 0;
let pedido = 0;

/** repouso, ouvindo, pensando, respondendo, lembrando ou atencao. */
export function mudarEstado(nome) {
  if (!ESTADOS[nome] || nome === vida.estado) return;
  vida.estado = nome;
  document.body.dataset.alma = nome; // o CSS troca a cor da alma
}

export const estadoDaAlma = () => vida.estado;

/** Um texto chegou: um pulso curto de luz. */
export function pulsar() {
  vida.pulso = Math.min(vida.pulso + 0.35, 1);
}

/** Começou a responder: uma onda se abre a partir do núcleo. */
export function despertar() {
  abrirOnda(CORES.ciano);
}

/** A memória mudou: clarão dourado, e luz indo da mensagem até o núcleo. */
export function lembrar(deOnde) {
  const antes = vida.estado === "lembrando" ? "repouso" : vida.estado;
  mudarEstado("lembrando");
  setTimeout(() => vida.estado === "lembrando" && mudarEstado(antes), DURACAO_DO_CLARAO);
  explodir([CORES.dourado, CORES.dourado, CORES.violeta]);
  abrirOnda(CORES.dourado);
  ecoar(deOnde, CORES.dourado, 12);
}

/** Espera pelo relógio, e não a cada quadro do monitor: num de 240 Hz, sobram 210 por segundo. */
function agendar() {
  const quadros = haEfeitos() ? AJUSTES.quadrosDosEfeitos : AJUSTES.quadrosPorSegundo;
  relogio = setTimeout(() => (pedido = requestAnimationFrame(laco)), 1000 / quadros - 4);
}

function laco(agora) {
  const passo = (anterior ? Math.min((agora - anterior) / (1000 / 60), 4) : 1) * calma();
  anterior = agora;
  viver(passo);
  piscar(agora, passo);
  moverNucleos(passo, paraOndeOlhar(agora));
  moverNevoa(passo);
  moverEstrelas(passo);
  desenharEfeitos(passo);
  agendar();
}

function parar() {
  clearTimeout(relogio);
  cancelAnimationFrame(pedido);
}

function continuar() {
  parar();
  anterior = 0;
  if (!document.hidden) agendar(); // aba escondida não gasta nada
}

/** Liga a alma nas telas do fundo: { nevoa, estrelas, efeitos }. Devolve a função que desliga tudo. */
export function ligar({ nevoa, estrelas, efeitos }) {
  for (const [tela, preparar] of [[nevoa, prepararNevoa], [estrelas, prepararEstrelas]]) {
    preparar(tela);
    // o Windows pode tirar a placa de vídeo do navegador por um instante; o céu se refaz
    tela.addEventListener("webglcontextlost", (evento) => evento.preventDefault());
    tela.addEventListener("webglcontextrestored", () => preparar(tela));
  }
  prepararEfeitos(efeitos);
  let espera;
  const redesenhar = () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      medirNevoa();
      medirEstrelas();
    }, ESPERA_DO_TAMANHO);
  };
  const desligar = new AbortController();
  const opcoes = { signal: desligar.signal, passive: true };
  addEventListener("resize", redesenhar, opcoes);
  addEventListener("pointermove", anotarPonteiro, opcoes);
  addEventListener("pointerdown", anotarPonteiro, opcoes);
  document.addEventListener("visibilitychange", continuar, opcoes);
  continuar();
  return () => {
    desligar.abort();
    clearTimeout(espera);
    parar();
  };
}
