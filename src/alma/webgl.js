// O mínimo para a placa de vídeo desenhar. Sem WebGL devolve null, e fica o degradê do CSS.

const OPCOES = { antialias: false, depth: false, powerPreference: "low-power" };

export const abrirWebgl = (tela) => tela.getContext("webgl", OPCOES);

/** Um programa e a memória dos seus vértices. "partes" = { atributo: quantos números }. */
export function criarPrograma(gl, vertices, pixels, partes) {
  const programa = gl.createProgram();
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vertices], [gl.FRAGMENT_SHADER, pixels]]) {
    const shader = gl.createShader(tipo);
    gl.shaderSource(shader, codigo);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  const memoria = gl.createBuffer();
  const porVertice = Object.values(partes).reduce((soma, quantos) => soma + quantos, 0);
  const atributos = Object.entries(partes).map(([nome, quantos]) => [gl.getAttribLocation(programa, nome), quantos]);
  const lugares = new Map();

  /** Onde fica um "uniform" (um valor igual para todos os vértices). */
  function onde(nome) {
    if (!lugares.has(nome)) lugares.set(nome, gl.getUniformLocation(programa, nome));
    return lugares.get(nome);
  }

  function usar() {
    gl.useProgram(programa);
  }

  /** Envia os vértices (uma lista de números) e desenha. */
  function desenhar(forma, numeros) {
    gl.bindBuffer(gl.ARRAY_BUFFER, memoria);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(numeros), gl.STREAM_DRAW);
    let inicio = 0;
    for (const [lugar, quantos] of atributos) {
      gl.enableVertexAttribArray(lugar);
      gl.vertexAttribPointer(lugar, quantos, gl.FLOAT, false, porVertice * 4, inicio * 4);
      inicio += quantos;
    }
    gl.drawArrays(forma, 0, numeros.length / porVertice);
  }

  return { onde, usar, desenhar };
}
