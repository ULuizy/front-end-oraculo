// Um ponto de luz colorido. Cada cor é desenhada uma vez e depois só copiada.

const prontas = new Map(); // cor -> a luz pronta naquela cor

function luzPronta(cor) {
  if (!prontas.has(cor)) {
    const tela = document.createElement("canvas");
    tela.width = tela.height = 32;
    const pincel = tela.getContext("2d");
    const degrade = pincel.createRadialGradient(16, 16, 0, 16, 16, 16);
    degrade.addColorStop(0, "rgb(255 255 255)");
    degrade.addColorStop(0.14, `rgb(${cor.join(" ")} / .95)`);
    degrade.addColorStop(0.3, `rgb(${cor.join(" ")} / .45)`);
    degrade.addColorStop(1, `rgb(${cor.join(" ")} / 0)`);
    pincel.fillStyle = degrade;
    pincel.fillRect(0, 0, 32, 32);
    prontas.set(cor, tela);
  }
  return prontas.get(cor);
}

export function brilhar(pincel, x, y, r, alfa, cor) {
  const tamanho = r * 7;
  pincel.globalAlpha = Math.max(0, Math.min(1, alfa));
  pincel.drawImage(luzPronta(cor), x - tamanho / 2, y - tamanho / 2, tamanho, tamanho);
}

export const sorteio = (de, ate) => de + Math.random() * (ate - de);
