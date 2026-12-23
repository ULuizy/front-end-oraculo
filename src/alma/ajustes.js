// Para mexer na alma, comece por aqui (e pelas variáveis --alma-* do base.css).
// Regra: parada, a tela quase não gasta. Mudou algo aqui? Meça o uso da placa de vídeo de novo.

export const AJUSTES = {
  quadrosPorSegundo: 30, // da íris e das estrelas; mais que isso só gasta placa de vídeo
  quadrosDosEfeitos: 60, // ondas e pontos de luz, que duram um ou dois segundos
  quadrosDaNevoa: 10, // ela muda tão devagar que mais que isso não se nota
  velocidadeDaNevoa: 1.7, // 1 = calma, 2 = agitada
  passeioDaNevoa: 110, // pixels para cada lado; não pode passar de --sobra-da-nevoa (alma.css)
  detalheDaNevoa: 1 / 5, // resolução dela: maior = mais nítida e mais pesada
  maximoDeEstrelas: 260,
  estrelasDoNucleo: 16, // as que nascem em volta da íris
  velocidadeDasEstrelas: 1.7, // 1 = calmas, 2 = agitadas
  estrelasPorArea: 1 / 9000, // estrelas do fundo por pixel² de tela
  alcanceDaConstelacao: 190, // px: tamanho das constelações
  brilhoDaNevoa: 0.62, // 0 a 1: quanto a nebulosa do fundo aparece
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
  repouso: { subida: 1, ritmo: 4.4, giro: 0.13, brilho: 0.95, atracao: 0 },
  ouvindo: { subida: 1.2, ritmo: 3.2, giro: 0.2, brilho: 1.1, atracao: 0 },
  pensando: { subida: 0.6, ritmo: 1.5, giro: 0.7, brilho: 1.3, atracao: 1 },
  respondendo: { subida: 1.4, ritmo: 1.15, giro: 0.32, brilho: 1.2, atracao: 0 },
  lembrando: { subida: 1.7, ritmo: 2.1, giro: 0.3, brilho: 1.4, atracao: 0 },
  atencao: { subida: 0.8, ritmo: 3.2, giro: 0.1, brilho: 0.9, atracao: 0 },
};
