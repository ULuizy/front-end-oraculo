// O que todo formulário da administração faz igual: ler o registro, gravar, avisar e seguir para o lugar certo.

import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { anunciar, caminhoDe, falar } from "./estado.js";

/** Os três botões do fim do formulário: qual foi clicado decide para onde ir. */
export const DEPOIS = { lista: "lista", continuar: "continuar", outro: "outro" };

export function usarFormulario() {
  const rota = useRoute();
  const roteador = useRouter();
  const { secao, id = "" } = rota.params;
  const estado = reactive({ registro: null, erro: "", ocupado: false });
  const versao = ref(0); // muda para o formulário voltar em branco

  async function tentar(acao) {
    Object.assign(estado, { erro: "", ocupado: true });
    try {
      return await acao();
    } catch (falha) {
      estado.erro = falha.message;
      return null;
    } finally {
      estado.ocupado = false;
    }
  }

  const ler = () => tentar(async () => (estado.registro = await falar(caminhoDe(secao, id))));

  const empresas = ref([]); // só quem cria conta ou convite precisa escolher uma
  const lerEmpresas = () => tentar(async () => (empresas.value = await falar("/empresas/opcoes?so_ativas=true")));

  /** "gravar" devolve { id, texto, segredo }: o id de depois, a frase da faixa e o que só aparece uma vez. */
  const salvar = (evento, gravar) => tentar(async () => {
    const depois = evento.submitter?.value || DEPOIS.lista;
    const { id: novo, texto, segredo } = await gravar();
    await seguir(depois, novo);
    anunciar(texto, segredo);
  });

  function seguir(depois, novo) {
    if (depois === DEPOIS.lista) return roteador.push(`/admin/${secao}`);
    if (depois === DEPOIS.outro && !id) return versao.value++;
    if (depois === DEPOIS.outro) return roteador.push(`/admin/${secao}/novo`);
    if (novo && novo !== id) return roteador.replace(`/admin/${secao}/${encodeURIComponent(novo)}`);
    return ler();
  }

  if (id) ler();
  return { secao, id, estado, versao, empresas, tentar, lerEmpresas, salvar };
}
