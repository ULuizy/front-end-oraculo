// O núcleo: a íris em SVG. O desenho está em NucleoDaAlma.vue; aqui, só o movimento.

import { AJUSTES } from "./ajustes.js";
import { olhoFechado } from "./olhar.js";
import { centro, faseDaRespiracao, vida } from "./vida.js";

const PARTES = ["aura", "anel-de-fora", "anel-de-dentro", "fios", "iris", "fibras", "olhar", "cometas"];
const VOLTAS = [-0.55, 0.4, -0.3]; // velocidade e sentido de cada cometa
const nucleos = new Set(); // os que se mexem; os antigos da conversa ficam parados

/** Passa a mover um <svg>. Sem "vivo", desenha uma vez e deixa parado. */
export function registrar(svg, vivo) {
  const partes = Object.fromEntries(PARTES.map((nome) => [nome, svg.querySelector(`[data-parte="${nome}"]`)]));
  const registro = { svg, partes, olho: { x: 0, y: 0 }, giro: Math.random() * 360, desvio: Math.random() * 10 };
  if (vivo) nucleos.add(registro);
  desenhar(registro);
  return registro;
}

export function aquietar(registro) {
  nucleos.delete(registro);
}

export function moverNucleos(passo, alvo) {
  // mede todos antes de mexer em algum: alternar faria o navegador recalcular a página a cada um
  const visiveis = [...nucleos].map((registro) => [registro, centro(registro.svg)]).filter(([, meio]) => meio);
  for (const [registro, meio] of visiveis) {
    registro.giro += vida.humor.giro * passo;
    seguirOlhar(registro.olho, meio, alvo, passo);
    desenhar(registro);
  }
}

function seguirOlhar(olho, meio, alvo, passo) {
  const dx = alvo.x - meio.x;
  const dy = alvo.y - meio.y;
  const distancia = Math.hypot(dx, dy) || 1;
  const quanto = Math.min(distancia / 260, 1) * AJUSTES.alcanceDoOlhar;
  const rapidez = 1 - (1 - AJUSTES.inerciaDoOlhar) ** passo; // igual em qualquer número de quadros
  olho.x += ((dx / distancia) * quanto - olho.x) * rapidez;
  olho.y += ((dy / distancia) * quanto - olho.y) * rapidez;
}

const n = (valor) => valor.toFixed(3);
const mover = (olho, quanto) => `translate(${n(olho.x * quanto)} ${n(olho.y * quanto)})`;

function desenhar({ partes, olho, giro, desvio }) {
  const { respiro, pulso, humor } = vida;
  const transformar = (parte, valor) => partes[parte].setAttribute("transform", valor);
  const opacidade = (parte, valor) => partes[parte].setAttribute("opacity", n(Math.min(1, valor)));
  const forte = humor.brilho + pulso * 0.4;
  const escala = 1 + respiro * 0.045 + pulso * 0.03;
  const aberto = 1 - olhoFechado() * 0.92;
  const pupila = 1 - respiro * 0.1 + humor.atracao * 0.12 + pulso * 0.15; // a pupila também respira
  const balanco = Math.sin(faseDaRespiracao() * 0.7 + desvio) * 10;

  transformar("aura", `scale(${n(0.9 + respiro * 0.12 + pulso * 0.08)})`);
  opacidade("aura", 0.55 + respiro * 0.3 * forte);
  // os anéis seguem o olhar um pouco (mais perto, mais se movem): dá profundidade
  transformar("anel-de-fora", `${mover(olho, 0.22)} rotate(${n(giro)})`);
  transformar("anel-de-dentro", `${mover(olho, 0.4)} rotate(${n(-giro * 1.6 + desvio)})`);
  transformar("fios", `rotate(${n(giro * 0.7 + balanco)}) scale(${n(1 + respiro * 0.03)})`);
  opacidade("fios", 0.35 + respiro * 0.35 * forte);
  transformar("iris", `${mover(olho, 0.55)} scale(${n(escala)} ${n(escala * aberto)})`);
  transformar("fibras", `rotate(${n(-giro * 0.25)}) scale(${n(1 + pulso * 0.05)})`);
  // só os núcleos grandes têm cometas: cada um corre na sua órbita
  partes.cometas?.childNodes.forEach((cometa, i) => cometa.setAttribute?.("stroke-dashoffset", n(giro * VOLTAS[i % VOLTAS.length])));
  transformar("olhar", `translate(${n(olho.x)} ${n(olho.y * aberto)}) scale(${n(pupila)} ${n(pupila * aberto)})`);
}
