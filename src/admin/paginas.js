/** Os números do rodapé: as pontas e as vizinhas da atual; 0 é o "…" entre elas. */
export function paginas(atual, ultima) {
  const mostradas = [...new Set([1, 2, atual - 2, atual - 1, atual, atual + 1, atual + 2, ultima - 1, ultima])]
    .filter((numero) => numero >= 1 && numero <= ultima).sort((a, b) => a - b);
  return mostradas.flatMap((numero, i) => (i && numero - mostradas[i - 1] > 1 ? [0, numero] : [numero]));
}
