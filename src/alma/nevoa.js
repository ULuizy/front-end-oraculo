// A névoa do fundo: muda de forma e passeia devagar. É desenhada bem pequena e poucas vezes por
// segundo; a placa de vídeo só estica, e como ela é borrada não se percebe.

import { AJUSTES, CORES } from "./ajustes.js";
import { abrirWebgl, criarPrograma } from "./webgl.js";

const VERTICES = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
const PIXELS = `
precision highp float;
uniform vec2 tela;
uniform float tempo, forca;
uniform vec3 cor, violeta, indigo;

float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1., 0.)), f.x), mix(acaso(i + vec2(0., 1.)), acaso(i + 1.), f.x), f.y);
}
float nuvem(vec2 p) {
  float soma = 0., peso = .5;
  for (int i = 0; i < 4; i++) { soma += peso * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; peso *= .5; }
  return soma;
}
void main() {
  vec2 p = gl_FragCoord.xy / tela.y;
  p *= 1.7;
  float t = tempo * .03;
  vec2 q = vec2(nuvem(p + t), nuvem(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(nuvem(p + 2.6 * q + vec2(1.7, 9.2) + t * 1.4), nuvem(p + 2.6 * q + vec2(8.3, 2.8) - t));
  float f = nuvem(p + 2.4 * r);
  vec3 tom = mix(indigo, violeta, smoothstep(.2, .8, q.x));
  tom = mix(tom, cor, smoothstep(.45, .85, r.y) * .75);
  float veu = smoothstep(.32, .85, f) * .62 + pow(smoothstep(.45, .8, r.x), 3.) * .35;
  vec3 final = tom * veu * forca;
  final += (acaso(gl_FragCoord.xy) - .5) / 128.; // sem faixas no degradê
  gl_FragColor = vec4(final, max(final.r, max(final.g, final.b)));
}`;
const UM_TRIANGULO = [-1, -1, 3, -1, -1, 3]; // cobre a tela inteira

let tela;
let gl;
let programa;
let tempo = Math.random() * 900; // segundos; cada visita vê um céu um pouco diferente
let espera = 0;

export function prepararNevoa(canvas) {
  tela = canvas;
  gl = abrirWebgl(tela);
  if (!gl) return;
  programa = criarPrograma(gl, VERTICES, PIXELS, { p: 2 });
  programa.usar();
  gl.uniform1f(programa.onde("forca"), AJUSTES.brilhoDaNevoa);
  for (const [nome, cor] of [["cor", CORES.ciano], ["violeta", CORES.violeta], ["indigo", CORES.indigo]]) {
    gl.uniform3fv(programa.onde(nome), cor.map((canal) => canal / 255));
  }
  medirNevoa();
}

/** Muda de tamanho e já desenha: sem quadro vazio no meio, não pisca. */
export function medirNevoa() {
  if (!gl) return;
  tela.width = Math.ceil(tela.offsetWidth * AJUSTES.detalheDaNevoa);
  tela.height = Math.ceil(tela.offsetHeight * AJUSTES.detalheDaNevoa);
  gl.viewport(0, 0, tela.width, tela.height);
  gl.uniform2f(programa.onde("tela"), tela.width, tela.height);
  desenhar();
}

function desenhar() {
  gl.uniform1f(programa.onde("tempo"), tempo);
  programa.desenhar(gl.TRIANGLES, UM_TRIANGULO);
}

export function moverNevoa(passo) {
  if (!gl) return;
  const segundos = passo / 60;
  tempo += segundos * AJUSTES.velocidadeDaNevoa;
  const x = Math.sin(tempo * 0.042) * AJUSTES.passeioDaNevoa;
  const y = Math.cos(tempo * 0.031) * AJUSTES.passeioDaNevoa;
  tela.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
  espera -= segundos;
  if (espera > 0) return;
  espera = 1 / AJUSTES.quadrosDaNevoa;
  desenhar();
}
