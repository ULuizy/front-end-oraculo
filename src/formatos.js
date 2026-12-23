// Pequenos textos usados em mais de uma tela.

const DATA = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export const quando = (iso) => (iso ? DATA.format(new Date(iso)) : "—");
export const inicial = (texto) => (texto.trim()[0] || "?").toUpperCase();
