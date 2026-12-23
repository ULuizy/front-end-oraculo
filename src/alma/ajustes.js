// Para mexer na alma, comece por aqui (e pelas variáveis --alma-* do base.css).
// Regra: parada, a tela quase não gasta. Só a íris se mexe; o céu é uma imagem desenhada uma vez.

export const AJUSTES = {
  quadrosPorSegundo: 30, // da íris; mais que isso só gasta placa de vídeo
  quadrosDosEfeitos: 60, // ondas e pontos de luz, que duram um ou dois segundos
  estrelasPorArea: 1 / 9000, // estrelas do fundo por pixel² de tela
  brilhoDaNevoa: 0.62, // 0 a 1: quanto a nebulosa do fundo aparece
  detalheDaNevoa: 1 / 3, // resolução da nebulosa (só pesa na hora de desenhar)
  alcanceDoOlhar: 6.5, // quanto a pupila anda (o núcleo mede 100)
  inerciaDoOlhar: 0.11, // 0 a 1: menor = olhar mais lento
  olharSozinhoApos: 2200, // ms sem mexer o mouse até o olho passear sozinho
  piscarCada: [3500, 8000], // ms entre uma piscada e outra (sorteado)
  suavidadeDoEstado: 0.035, // 0 a 1: quão rápido a alma muda de humor
  calmaReduzida: 0.85, // velocidade com "movimento reduzido" no sistema (nunca 0: parada parecia travada)
};

export const CORES = {
  ciano: [111, 227, 255],
  violeta: [150, 130, 255],
  indigo: [96, 98, 230],
  dourado: [245, 213, 138],
};

// como a alma se comporta em cada estado; os valores se misturam aos poucos
// (a cor de cada estado fica no base.css: --cor-da-alma)
export const ESTADOS = {
  repouso: { ritmo: 4.4, giro: 0.13, brilho: 0.95, atracao: 0 },
  ouvindo: { ritmo: 3.2, giro: 0.2, brilho: 1.1, atracao: 0 },
  pensando: { ritmo: 1.5, giro: 0.7, brilho: 1.3, atracao: 1 },
  respondendo: { ritmo: 1.15, giro: 0.32, brilho: 1.2, atracao: 0 },
  lembrando: { ritmo: 2.1, giro: 0.3, brilho: 1.4, atracao: 0 },
  atencao: { ritmo: 3.2, giro: 0.1, brilho: 0.9, atracao: 0 },
};
