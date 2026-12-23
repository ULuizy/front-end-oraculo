// As estrelas: sobem sozinhas, cintilam, mergulham na íris quando ela pensa e se ligam em
// constelações, perto do mouse e em volta de pontos que passeiam pelo céu. O processador só
// calcula onde cada uma está; quem desenha todas de uma vez é a placa de vídeo.

import { AJUSTES, CORES } from "./ajustes.js";
import { sorteio } from "./luzes.js";
import { ponteiro } from "./olhar.js";
import { vida } from "./vida.js";
import { abrirWebgl, criarPrograma } from "./webgl.js";

const POSICAO = "uniform vec2 tela; vec4 naTela(vec2 p) { return vec4(p / tela * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }";
const PONTO = `${POSICAO}
attribute vec4 estrela; // x, y, tamanho e brilho
attribute vec3 tom;
varying vec4 luz;
void main() { gl_Position = naTela(estrela.xy); gl_PointSize = estrela.z; luz = vec4(tom, estrela.w); }`;
const LUZ_DO_PONTO = `
precision mediump float;
varying vec4 luz;
void main() {
  float longe = length(gl_PointCoord - .5) * 2.;
  float forca = longe < .3 ? mix(1., .45, longe / .3) : .45 * (1. - (longe - .3) / .7);
  forca = clamp(forca, 0., 1.) * luz.a;
  gl_FragColor = vec4(mix(vec3(1.), luz.rgb, min(longe / .14, 1.)) * forca, forca);
}`;
const FIO = `${POSICAO}
attribute vec4 ponta; // x, y, lado do fio (-1 ou 1) e brilho
varying vec2 luz;
void main() { gl_Position = naTela(ponta.xy); luz = ponta.zw; }`;
const LUZ_DO_FIO = `
precision mediump float;
uniform vec3 cor;
varying vec2 luz;
void main() { float forca = (1. - abs(luz.x)) * luz.y; gl_FragColor = vec4(cor * forca, forca); }`;

const CORES_DO_CEU = [CORES.ciano, CORES.violeta, CORES.violeta, CORES.indigo].map((cor) => cor.map((canal) => canal / 255));
const ESPESSURA_DO_FIO = 1.3; // px para cada lado, já contando a borda macia
// pontos que passeiam sozinhos: [ritmo em x, ritmo em y, início]
const PASSEIOS = [[0.05, 0.037, 0], [0.034, 0.053, 2.6]];
const FORCA_SOZINHA = 0.6; // as que passeiam brilham menos que a do mouse, para não atrapalhar a leitura

const estrelas = [];
let tela;
let gl;
let pontos;
let fios;
let estadoDaCor; // a cor dos fios vem do CSS e só é lida quando a alma muda de estado
let segundos = Math.random() * 100;

export function prepararEstrelas(canvas) {
  tela = canvas;
  gl = abrirWebgl(tela);
  if (!gl) return;
  pontos = criarPrograma(gl, PONTO, LUZ_DO_PONTO, { estrela: 4, tom: 3 });
  fios = criarPrograma(gl, FIO, LUZ_DO_FIO, { ponta: 4 });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE); // luz somada com luz
  estadoDaCor = null;
  medirEstrelas();
}

/** Muda de tamanho e já desenha: sem quadro vazio no meio, não pisca. */
export function medirEstrelas() {
  if (!gl) return;
  Object.assign(tela, { width: innerWidth, height: innerHeight });
  gl.viewport(0, 0, innerWidth, innerHeight);
  for (const programa of [pontos, fios]) {
    programa.usar();
    gl.uniform2f(programa.onde("tela"), innerWidth, innerHeight);
  }
  const quantas = Math.min(AJUSTES.maximoDeEstrelas, Math.round(innerWidth * innerHeight * AJUSTES.estrelasPorArea));
  while (estrelas.length < quantas) estrelas.push(novaEstrela(null, sorteio(0, innerHeight)));
  estrelas.length = quantas;
  desenhar();
}

function novaEstrela(nucleo, y = innerHeight + 10) {
  return {
    x: nucleo ? nucleo.x + sorteio(-1.2, 1.2) * nucleo.raio : sorteio(0, innerWidth),
    y: nucleo ? nucleo.y + nucleo.raio * sorteio(0.2, 1.2) : y,
    vx: 0,
    vy: 0,
    r: 0.5 + Math.random() ** 2 * 2.2,
    brilho: sorteio(0.25, 0.8),
    fase: sorteio(0, Math.PI * 2),
    pisca: Math.random() < 0.25 ? sorteio(1.8, 7) : 0, // uma em cada quatro cintila
    cor: CORES_DO_CEU[Math.floor(Math.random() * CORES_DO_CEU.length)],
    doNucleo: Boolean(nucleo),
  };
}

export function moverEstrelas(passo) {
  if (!gl) return;
  segundos += passo / 60;
  estrelas.forEach((estrela, i) => {
    const acabou = mover(estrela, passo);
    // algumas nascem em volta da íris; as outras, embaixo da tela
    if (acabou) Object.assign(estrela, novaEstrela(acabou === "saiu" && i < AJUSTES.estrelasDoNucleo ? vida.meio : null));
  });
  desenhar();
}

/** Anda um passo. Diz se ela "mergulhou" na íris ou "saiu" da tela. */
function mover(estrela, passo) {
  const { meio, humor } = vida;
  estrela.fase += 0.01 * passo;
  estrela.vx = (estrela.vx + Math.sin(estrela.fase) * 0.005 * passo) * 0.985 ** passo;
  if (meio && humor.atracao > 0.02) {
    if (mergulhar(estrela, passo) < meio.raio * 0.5) return "mergulhou";
  } else {
    const subida = -(0.08 + estrela.r * 0.08) * humor.subida * AJUSTES.velocidadeDasEstrelas;
    estrela.vy += (subida - estrela.vy) * 0.02 * passo;
  }
  estrela.x += estrela.vx * passo;
  estrela.y += estrela.vy * passo;
  const longeDoNucleo = estrela.doNucleo && meio && Math.abs(estrela.y - meio.y) > meio.raio * 3.2;
  const fora = estrela.y < -12 || estrela.x < -12 || estrela.x > innerWidth + 12;
  return longeDoNucleo || fora ? "saiu" : "";
}

/** Pensando: a íris puxa as estrelas. Devolve a distância até ela. */
function mergulhar(estrela, passo) {
  const dx = vida.meio.x - estrela.x;
  const dy = vida.meio.y - estrela.y;
  const distancia = Math.hypot(dx, dy) || 1;
  const forca = vida.humor.atracao * Math.min(1, 260 / distancia) * 0.045 * passo;
  estrela.vx = (estrela.vx + (dx / distancia) * forca) * 0.97 ** passo;
  estrela.vy = (estrela.vy + (dy / distancia) * forca) * 0.97 ** passo;
  return distancia;
}

function desenhar() {
  const luzes = [];
  const linhas = [];
  for (const { x, y, r, brilho, pisca, fase, cor } of estrelas) {
    const cintila = pisca ? 0.55 + 0.45 * Math.sin(segundos * pisca + fase) : 1;
    luzes.push(x, y, r * 7, brilho * cintila * vida.humor.brilho, ...cor);
  }
  constelar(ponteiro, 1, luzes, linhas);
  for (const [ritmoX, ritmoY, inicio] of PASSEIOS) {
    const x = innerWidth * (0.5 + 0.45 * Math.sin(segundos * ritmoX + inicio));
    const y = innerHeight * (0.5 + 0.42 * Math.cos(segundos * ritmoY + inicio));
    constelar({ x, y }, FORCA_SOZINHA, luzes, linhas);
  }
  gl.clear(gl.COLOR_BUFFER_BIT);
  fios.usar();
  acertarCorDosFios();
  fios.desenhar(gl.TRIANGLES, linhas);
  pontos.usar();
  pontos.desenhar(gl.POINTS, luzes);
}

/** As estrelas em volta de um ponto acendem e se ligam por fios de luz. */
function constelar(centro, forca, luzes, linhas) {
  const alcance = AJUSTES.alcanceDaConstelacao;
  const perto = [];
  for (const { x, y, r, cor } of estrelas) {
    const proximidade = 1 - Math.hypot(x - centro.x, y - centro.y) / alcance;
    if (proximidade <= 0) continue;
    luzes.push(x, y, r * 12, proximidade * forca, ...cor);
    for (const outra of perto) {
      const folga = 1 - Math.hypot(x - outra.x, y - outra.y) / (alcance * 0.7);
      if (folga > 0) ligar({ x, y }, outra, Math.sqrt(Math.min(proximidade, outra.proximidade) * folga) * 0.6 * forca, linhas);
    }
    perto.push({ x, y, proximidade });
  }
}

/** Um fio é um retângulo bem fino (dois triângulos), com as bordas apagando. */
function ligar(de, ate, brilho, linhas) {
  const comprimento = Math.hypot(ate.x - de.x, ate.y - de.y) || 1;
  const x = (-(ate.y - de.y) / comprimento) * ESPESSURA_DO_FIO;
  const y = ((ate.x - de.x) / comprimento) * ESPESSURA_DO_FIO;
  const canto = (ponto, lado) => [ponto.x + x * lado, ponto.y + y * lado, lado, brilho];
  linhas.push(...canto(de, -1), ...canto(de, 1), ...canto(ate, -1), ...canto(de, 1), ...canto(ate, 1), ...canto(ate, -1));
}

function acertarCorDosFios() {
  if (estadoDaCor === vida.estado) return;
  estadoDaCor = vida.estado;
  gl.uniform3fv(fios.onde("cor"), getComputedStyle(tela).color.match(/\d+/g).slice(0, 3).map((canal) => canal / 255));
}
