// Troca de cena em que a íris viaja de um lugar para o outro (View Transitions do navegador).

import { nextTick } from "vue";

/** Faz a mudança com a animação (sem o recurso, só muda). Termina quando a mudança aconteceu. */
export async function mudarDeCena(mudar) {
  if (!document.startViewTransition || document.hidden) return mudar();
  const cena = document.startViewTransition(async () => {
    mudar();
    await nextTick();
  });
  cena.ready.catch(() => {}); // o navegador pode pular a animação (outra começou, aba escondida)
  await cena.updateCallbackDone;
}
