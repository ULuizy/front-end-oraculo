/** Copia o texto e devolve a frase que diz se deu certo. */
export async function copiar(texto, rotulo) {
  try {
    await navigator.clipboard.writeText(texto);
    return `Copiado: ${rotulo}.`;
  } catch {
    return "Não consegui copiar. Selecione e copie à mão.";
  }
}
