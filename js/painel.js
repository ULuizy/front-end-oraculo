"use strict";

// O painel do núcleo: a alma (ALMA.md), as anotações (MEMORIA.md) e o que o Oráculo aprendeu.
// Qualquer pessoa vê; só o administrador muda. Quem confere a permissão é o servidor:
// aqui os botões de mudar só aparecem para quem pode.

const painel = $("#painel");
const TEXTOS = ["alma", "anotacoes"]; // os dois arquivos que o administrador edita

let contaDaMemoria = ""; // de quem são os fatos e jeitos na tela; vazio = a própria conta
let podeAlterar = false;

// ---------- abrir, fechar e abas ----------

const painelAberto = () => !painel.inert;

function abrirPainel(aba = "alma") {
  fecharTrilho(); // no celular, a gaveta dá lugar ao painel
  const estavaFechado = !painelAberto();
  document.body.classList.add("painel-aberto");
  painel.inert = false;
  escolherAba(aba);
  if (estavaFechado) {
    if (!$("#alma-do-painel").firstChild) $("#alma-do-painel").append(Alma.criar());
    contaDaMemoria = "";
    pedirAoNucleo(""); // sempre lê de novo: o administrador pode ter mudado algo
  }
  $(`#aba-${aba}`).focus();
}

function fecharPainel() {
  document.body.classList.remove("painel-aberto");
  painel.inert = true;
  for (const nome of ["alma", "memoria"]) $(`#abrir-${nome}`).removeAttribute("aria-pressed");
}

/** O botão do trilho abre o painel; clicado de novo na mesma aba, fecha. */
function alternarPainel(aba) {
  if (painelAberto() && painel.dataset.aba === aba) fecharPainel();
  else abrirPainel(aba);
}

function escolherAba(aba) {
  painel.dataset.aba = aba;
  for (const nome of ["alma", "memoria"]) {
    $(`#aba-${nome}`).setAttribute("aria-selected", String(nome === aba));
    $(`#parte-${nome}`).hidden = nome !== aba;
    $(`#abrir-${nome}`).setAttribute("aria-pressed", String(nome === aba));
  }
  medirVeias();
}

function atualizarPainelSeAberto() {
  if (painelAberto()) pedirAoNucleo("");
}

// ---------- alma e anotações: fragmentos numa veia de luz ----------

function fragmento({ titulo, corpo }, posicao) {
  const elemento = criar("article", "fragmento");
  elemento.style.setProperty("--i", posicao); // cada um surge e pulsa um pouco depois do outro
  if (titulo) elemento.append(criar("h4", "", titulo));
  if (corpo) {
    const texto = criar("div", "rico");
    texto.append(formatar(corpo));
    elemento.append(texto);
  } else {
    elemento.append(criar("p", "fragmento-vazio", "Nada anotado ainda."));
  }
  return elemento;
}

/** A seiva desce a veia inteira: a altura dela muda com o texto. */
function medirVeias() {
  requestAnimationFrame(() => {
    for (const veia of painel.querySelectorAll(".veia")) {
      veia.style.setProperty("--altura-da-veia", `${Math.max(veia.clientHeight - 90, 40)}px`);
    }
  });
}

function mostrarTexto(nome, texto) {
  $(`#${nome}-secoes`).replaceChildren(...secoes(texto).map(fragmento));
  $(`#${nome}-editor`).value = texto;
  editar(nome, false);
}

/** Troca entre ler os fragmentos e editar o arquivo (só o administrador vê o botão). */
function editar(nome, ligar) {
  $(`#${nome}-secoes`).hidden = ligar;
  $(`#${nome}-edicao`).hidden = !ligar;
  const botaoDeEditar = painel.querySelector(`[data-editar="${nome}"]`);
  botaoDeEditar.querySelector("span").textContent = ligar ? "Cancelar" : "Editar";
  botaoDeEditar.setAttribute("aria-pressed", String(ligar));
  if (ligar) $(`#${nome}-editor`).focus();
  medirVeias();
}

// ---------- memória aprendida: cápsulas ----------

function capsula(item, tipo, posicao) {
  const elemento = criar("li", "capsula");
  elemento.style.setProperty("--i", posicao);
  elemento.append(criar("span", "semente"));
  if (!podeAlterar) {
    elemento.append(criar("span", "capsula-texto", item.texto));
    return elemento;
  }
  const texto = criar("input", "capsula-texto");
  texto.value = item.texto;
  texto.maxLength = 150;
  texto.setAttribute("aria-label", `Texto do ${tipo}`);
  texto.addEventListener("input", () => elemento.classList.toggle("mudou", texto.value.trim() !== item.texto));
  const guardar = () => pedirAoNucleo("/memoria", { acao: "trocar", id: item.id, texto: texto.value });
  texto.addEventListener("keydown", (evento) => evento.key === "Enter" && elemento.classList.contains("mudou") && guardar());
  const esquecer = () => {
    elemento.classList.add("dissolvendo"); // some como fumaça; nada é apagado no banco
    elemento.addEventListener("animationend", () => pedirAoNucleo("/memoria", { acao: "esquecer", id: item.id }), { once: true });
  };
  elemento.append(
    texto,
    botao("botao-icone guardar", "Guardar a mudança", guardar, "confirmar"),
    botao("botao-icone esquecer", "Esquecer", esquecer, "esquecer"),
  );
  return elemento;
}

function mostrarMemoria(tipo, itens) {
  $(`#memoria-${tipo}`).replaceChildren(...itens.map((item, posicao) => capsula(item, tipo === "fatos" ? "fato" : "jeito", posicao)));
  $(`#contagem-${tipo}`).textContent = itens.length;
}

function opcaoDePessoa(pessoa, escolhido) {
  const rotulo = pessoa.nome === pessoa.usuario ? pessoa.usuario : `${pessoa.nome} (${pessoa.usuario})`;
  const opcao = criar("option", "", rotulo);
  opcao.value = pessoa.usuario;
  opcao.selected = pessoa.usuario === escolhido;
  return opcao;
}

// ---------- desenhar o que o servidor mandou ----------

function desenharNucleo(dados) {
  contaDaMemoria = dados.usuario;
  podeAlterar = dados.pode_alterar;
  for (const parte of painel.querySelectorAll(".so-admin")) parte.hidden = !podeAlterar;
  $("#painel-papel").textContent = podeAlterar
    ? "Administrador · pode mudar tudo; nada é apagado"
    : "Só leitura · quem muda é o administrador";
  $("#memoria-pessoa").replaceChildren(...dados.pessoas.map((pessoa) => opcaoDePessoa(pessoa, dados.usuario)));
  $("#memoria-dono").textContent = `O que o Oráculo aprendeu com ${dados.usuario}.`;
  mostrarTexto("alma", dados.alma);
  mostrarTexto("anotacoes", dados.anotacoes);
  mostrarMemoria("fatos", dados.fatos);
  mostrarMemoria("jeitos", dados.jeitos);
  $("#painel-feito").textContent = dados.mudancas.join("\n");
}

async function pedirAoNucleo(caminho, extra = {}) {
  const erro = $("#painel-erro");
  erro.textContent = $("#painel-feito").textContent = "";
  try {
    const retorno = await chamar(`/api/ia${caminho}`, { usuario: contaDaMemoria, ...extra });
    if (retorno.status === 401) return mostrarEntrada(SESSAO_ACABOU);
    const dados = await retorno.json();
    if (!retorno.ok) erro.textContent = dados.erro;
    else desenharNucleo(dados);
  } catch {
    erro.textContent = SEM_CONEXAO;
  }
}

// ---------- ligações ----------

$("#abrir-alma").addEventListener("click", () => alternarPainel("alma"));
$("#abrir-memoria").addEventListener("click", () => alternarPainel("memoria"));
$("#aba-alma").addEventListener("click", () => escolherAba("alma"));
$("#aba-memoria").addEventListener("click", () => escolherAba("memoria"));
$("#fechar-painel").addEventListener("click", () => {
  fecharPainel();
  campo.focus();
});
painel.addEventListener("keydown", (evento) => evento.key === "Escape" && $("#fechar-painel").click());

for (const nome of TEXTOS) {
  painel.querySelector(`[data-editar="${nome}"]`).addEventListener("click", () => editar(nome, $(`#${nome}-edicao`).hidden));
  $(`#${nome}-salvar`).addEventListener("click", () => pedirAoNucleo("/texto", { nome, texto: $(`#${nome}-editor`).value }));
}

$("#memoria-pessoa").addEventListener("change", (evento) => pedirAoNucleo("", { usuario: evento.target.value }));
$("#memoria-nova").addEventListener("submit", (evento) => {
  evento.preventDefault();
  pedirAoNucleo("/memoria", { acao: "incluir", tipo: $("#memoria-tipo").value, texto: $("#memoria-texto").value });
  $("#memoria-texto").value = "";
});
