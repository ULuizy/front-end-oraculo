// A conversa: as falas, a resposta que chega aos poucos e o modo quieto.

import { computed, reactive, ref } from "vue";
import { despertar, estadoDaAlma, mudarEstado, pulsar } from "../alma/alma.js";
import { chamar, eventos } from "../api.js";
import { mudarDeCena } from "../transicao.js";
import { painel } from "./painel.js";
import { avisar } from "./recado.js";
import { quandoSair, sessao, sessaoAcabou } from "./sessao.js";

const SEM_BANCO = "Respondendo sem consultar o banco";
const PESQUISOU = "Pesquisei na internet por:";
const CHAVE_DO_QUIETO = "oraculo-quieto";
const ATENCAO_VISIVEL = 2600; // ms do âmbar, para ser notado, antes de a alma descansar

export const falas = ref([]);
export const quieto = ref(localStorage.getItem(CHAVE_DO_QUIETO) === "1");
const pedidoAtual = ref(null); // permite parar a resposta que está chegando
export const respondendo = computed(() => pedidoAtual.value !== null);

let ultimoId = 0;

function acrescentar(fala) {
  falas.value.push(reactive({ id: ++ultimoId, ...fala }));
  return falas.value.at(-1);
}

function novaResposta() {
  return acrescentar({
    autor: "oraculo",
    texto: "",
    escrevendo: true,
    etapa: null, // o que está fazendo agora: { titulo, desde }
    selos: [], // de onde veio, podem ser vários: { tipo, rotulo, icone }
    notas: [], // avisos que ficam antes do texto: { tipo, texto }
    memoria: [], // o que mudou na memória, depois do texto
    etapas: [], // para o "ver detalhes": { titulo, desde, ate }
    consultas: [],
  });
}

function fecharEtapa(fala) {
  fala.etapa = null;
  const aberta = fala.etapas.at(-1);
  if (aberta && !aberta.ate) aberta.ate = Date.now();
}

function selar(fala, tipo, rotulo, icone) {
  if (!fala.selos.some((selo) => selo.rotulo === rotulo)) fala.selos.push({ tipo, rotulo, icone });
}

function terminar(fala) {
  if (!fala.escrevendo) return;
  fecharEtapa(fala);
  fala.escrevendo = false;
  const espera = estadoDaAlma() === "atencao" ? ATENCAO_VISIVEL : 0;
  setTimeout(() => !respondendo.value && mudarEstado("repouso"), espera);
}

// o que fazer com cada evento do servidor (veja app/api/transmissao.py)
const AO_RECEBER = {
  ia(_, nome) { // o modelo que está respondendo
    if (sessao.conta) sessao.conta.ia = nome;
  },
  etapa(fala, titulo) {
    fecharEtapa(fala);
    fala.etapa = { titulo, desde: Date.now() };
    fala.etapas.push({ ...fala.etapa, ate: 0 });
    mudarEstado("pensando");
  },
  sql(fala, texto) {
    fala.consultas.push(texto);
    selar(fala, "", "Consultou o banco", "banco");
  },
  texto(fala, pedaco) {
    if (!fala.texto) despertar();
    fecharEtapa(fala);
    fala.texto += pedaco;
    mudarEstado("respondendo");
    pulsar();
  },
  aviso(fala, texto) {
    if (texto.startsWith(SEM_BANCO)) { // vira o selo âmbar, sempre visível
      selar(fala, "sem-banco", SEM_BANCO, "sem-banco");
      mudarEstado("atencao");
      const motivo = texto.slice(SEM_BANCO.length).replace(/^[\s:.,-]+/, "");
      if (motivo) fala.notas.push({ tipo: "aviso", texto: motivo.charAt(0).toUpperCase() + motivo.slice(1) });
    } else if (texto.startsWith(PESQUISOU)) { // o que foi buscado aparece sempre
      selar(fala, "internet", "Pesquisou na internet", "mundo");
      fala.notas.push({ tipo: "internet", texto });
    } else {
      fala.notas.push({ tipo: "aviso", texto });
    }
  },
  memoria(fala, texto) { // pode chegar depois do "fim"
    fala.memoria.push(texto);
    painel.desatualizado = true;
  },
  erro(fala, texto) {
    fala.notas.push({ tipo: "erro", texto });
    mudarEstado("atencao");
    terminar(fala);
  },
  fim: terminar,
};

/** Uma fala do Oráculo que não veio do modelo (ex.: "sua senha foi trocada"). */
export function dizer(texto) {
  const fala = novaResposta();
  AO_RECEBER.texto(fala, texto);
  terminar(fala);
}

export async function perguntar(pergunta) {
  const controle = new AbortController();
  pedidoAtual.value = controle;
  const liberar = () => pedidoAtual.value === controle && (pedidoAtual.value = null);
  let fala;
  const comecar = () => {
    acrescentar({ autor: "pessoa", texto: pergunta });
    fala = novaResposta();
    fala.etapa = { titulo: "Pensando", desde: Date.now() };
  };
  if (falas.value.length) comecar();
  else await mudarDeCena(comecar); // a íris grande voa até a primeira resposta
  mudarEstado("pensando");

  try {
    const resposta = await chamar("/perguntar", { pergunta }, controle.signal);
    for await (const { tipo, texto } of eventos(resposta)) {
      if (tipo === "fim" || tipo === "erro") liberar(); // a próxima pergunta já pode ir
      AO_RECEBER[tipo]?.(fala, texto);
    }
    if (fala.escrevendo) AO_RECEBER.erro(fala, "A conexão caiu antes do fim da resposta.");
  } catch (erro) {
    if (controle.signal.aborted) AO_RECEBER.aviso(fala, "Resposta interrompida.");
    else if (!sessaoAcabou(erro) && fala.escrevendo) AO_RECEBER.erro(fala, erro.status ? erro.message : "Não consegui falar com o Oráculo. Tente de novo.");
  } finally {
    liberar();
    terminar(fala);
  }
}

export function parar() {
  pedidoAtual.value?.abort();
}

export function alternarQuieto() {
  quieto.value = !quieto.value;
  localStorage.setItem(CHAVE_DO_QUIETO, quieto.value ? "1" : "0");
  avisar(quieto.value ? "Modo quieto ligado: escondo etapas, tempos e detalhes técnicos." : "Modo quieto desligado.");
}

quandoSair(() => {
  parar();
  falas.value = [];
  mudarEstado("repouso");
});
