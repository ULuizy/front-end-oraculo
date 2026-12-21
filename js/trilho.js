"use strict";

// O trilho: a barra fina da esquerda. Em cima, Alma e Memória (abrem o painel ao lado);
// embaixo, a conta (Senha e Sair num menu pequeno). No celular ele vira gaveta, aberta pelo ☰.

const trilho = $("#trilho");
const menuDaConta = $("#menu-da-conta");
const botaoDaConta = $("#abrir-conta");

// ---------- gaveta (celular) ----------

function abrirTrilho() {
  document.body.classList.add("trilho-aberto");
  $("#fundo-do-trilho").hidden = false;
  $("#abrir-trilho").setAttribute("aria-expanded", "true");
  $("#abrir-alma").focus();
}

function fecharTrilho() {
  document.body.classList.remove("trilho-aberto");
  $("#fundo-do-trilho").hidden = true;
  $("#abrir-trilho").setAttribute("aria-expanded", "false");
}

// ---------- menu da conta ----------

function mostrarConta(nome) {
  botaoDaConta.textContent = (nome.trim()[0] || "?").toUpperCase(); // a inicial, como um avatar
  botaoDaConta.title = nome;
  $("#nome-da-conta").textContent = nome;
}

function abrirMenuDaConta() {
  menuDaConta.hidden = false;
  botaoDaConta.setAttribute("aria-expanded", "true");
  menuDaConta.querySelector("button").focus();
}

function fecharMenuDaConta() {
  menuDaConta.hidden = true;
  botaoDaConta.setAttribute("aria-expanded", "false");
}

botaoDaConta.addEventListener("click", () => (menuDaConta.hidden ? abrirMenuDaConta() : fecharMenuDaConta()));
// qualquer escolha no menu fecha o menu (e a gaveta, no celular)
menuDaConta.addEventListener("click", () => {
  fecharMenuDaConta();
  fecharTrilho();
});
document.addEventListener("pointerdown", (evento) => {
  if (!menuDaConta.hidden && !evento.target.closest(".trilho-conta")) fecharMenuDaConta();
});

// ---------- ligações ----------

$("#abrir-trilho").addEventListener("click", abrirTrilho);
$("#fundo-do-trilho").addEventListener("click", fecharTrilho);
trilho.addEventListener("keydown", (evento) => {
  if (evento.key !== "Escape") return;
  if (!menuDaConta.hidden) {
    fecharMenuDaConta();
    botaoDaConta.focus();
  } else {
    fecharTrilho();
  }
});
