// A luz que segue o mouse nas peças com a classe "luz" (o desenho está no base.css).

export function ligarLuz() {
  document.addEventListener("pointermove", ({ target, clientX, clientY }) => {
    const peca = target.closest?.(".luz");
    if (!peca) return;
    const caixa = peca.getBoundingClientRect();
    peca.style.setProperty("--luz-x", `${clientX - caixa.left}px`);
    peca.style.setProperty("--luz-y", `${clientY - caixa.top}px`);
  }, { passive: true });
}
