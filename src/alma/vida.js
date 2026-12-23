// O que a alma é neste instante. O laço (alma.js) atualiza; os desenhos só leem.

import { AJUSTES, ESTADOS } from "./ajustes.js";

export const vida = {
  estado: "repouso",
  humor: { ...ESTADOS.repouso }, // mistura entre o estado de antes e o de agora
  respiro: 0.5, // 0 a 1
  pulso: 0, // 0 a 1: luz curta quando chega texto
  principal: null, // o núcleo de onde saem os efeitos
  meio: null, // onde ele está na tela: { x, y, raio }
};
let fase = 0;

export const faseDaRespiracao = () => fase;

export function centro(svg) {
  const caixa = svg?.getBoundingClientRect();
  if (!caixa?.width) return null;
  return { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2, raio: caixa.width / 2 };
}

/** "passo" = quadros de 60 por segundo que se passaram. */
export function viver(passo) {
  const quanto = Math.min(1, AJUSTES.suavidadeDoEstado * passo);
  const alvo = ESTADOS[vida.estado];
  for (const nome of Object.keys(alvo)) vida.humor[nome] += (alvo[nome] - vida.humor[nome]) * quanto;
  fase += (passo / 60) * ((Math.PI * 2) / vida.humor.ritmo);
  vida.pulso *= 0.93 ** passo;
  // duas ondas de ritmos diferentes: respiração orgânica, nunca um relógio
  vida.respiro = 0.5 + Math.sin(fase) * 0.38 + Math.sin(fase * 0.37 + 1.3) * 0.12;
  vida.meio = centro(vida.principal?.svg);
}
