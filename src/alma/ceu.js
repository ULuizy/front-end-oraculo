// O céu do fundo: nebulosa e estrelas numa imagem só, desenhada uma vez por tamanho de tela.
// Depois de pronta, é uma figura parada: não gasta placa de vídeo nem processador.

import { AJUSTES, CORES } from "./ajustes.js";
import { brilhar, sorteio } from "./luzes.js";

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
  final += (acaso(gl_FragCoord.xy + tempo) - .5) / 128.; // sem faixas no degradê
  gl_FragColor = vec4(final, max(final.r, max(final.g, final.b)));
}`;

const CORES_DAS_ESTRELAS = [CORES.ciano, CORES.violeta, CORES.violeta, CORES.indigo];
const MOMENTO = Math.random() * 900; // cada visita vê um céu um pouco diferente

/** A nebulosa numa tela provisória, ou null sem WebGL (fica o degradê do CSS). */
function nebulosa(largura, altura) {
  const tela = document.createElement("canvas");
  tela.width = Math.ceil(largura * AJUSTES.detalheDaNevoa);
  tela.height = Math.ceil(altura * AJUSTES.detalheDaNevoa);
  const gl = tela.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICES], [gl.FRAGMENT_SHADER, PIXELS]]) {
    const shader = gl.createShader(tipo);
    gl.shaderSource(shader, codigo);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // um triângulo cobre a tela
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(programa, "p"), 2, gl.FLOAT, false, 0, 0);
  const onde = (nome) => gl.getUniformLocation(programa, nome);
  gl.uniform2f(onde("tela"), tela.width, tela.height);
  gl.uniform1f(onde("tempo"), MOMENTO);
  gl.uniform1f(onde("forca"), AJUSTES.brilhoDaNevoa);
  for (const [nome, cor] of [["cor", CORES.ciano], ["violeta", CORES.violeta], ["indigo", CORES.indigo]]) {
    gl.uniform3fv(onde(nome), cor.map((canal) => canal / 255));
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return { tela, soltar: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
}

/** Desenha tudo de uma vez, sem quadro vazio no meio (era o que piscava ao mudar o tamanho). */
export function desenharCeu(ceu) {
  const [largura, altura] = [innerWidth, innerHeight];
  const nuvens = nebulosa(largura, altura);
  Object.assign(ceu, { width: largura, height: altura });
  const pincel = ceu.getContext("2d");
  if (nuvens) {
    pincel.drawImage(nuvens.tela, 0, 0, largura, altura);
    nuvens.soltar(); // devolve a memória da placa de vídeo, que o modelo também usa
  }
  pincel.globalCompositeOperation = "lighter";
  const quantas = Math.round(largura * altura * AJUSTES.estrelasPorArea);
  for (let i = 0; i < quantas; i++) {
    const cor = CORES_DAS_ESTRELAS[i % CORES_DAS_ESTRELAS.length];
    brilhar(pincel, sorteio(0, largura), sorteio(0, altura), 0.5 + Math.random() ** 2 * 2.2, sorteio(0.25, 0.8), cor);
  }
}
