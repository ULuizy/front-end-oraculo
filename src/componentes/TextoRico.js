// <TextoRico texto="..."/>: markdown simples, sem interpretar HTML.
import { h } from "vue";
import { formatar } from "../texto.js";

export default function TextoRico({ texto }) {
  return h("div", { class: "rico" }, formatar(texto));
}
TextoRico.props = ["texto"];
