<script setup>
// Um fato ou jeito guardado. Quem pode, troca o texto (✓ ou Enter) ou esquece.
import { computed, ref } from "vue";
import Icone from "./Icone.vue";

const props = defineProps({
  item: { type: Object, required: true }, // { id, texto }
  tipo: { type: String, required: true }, // "fato" ou "jeito"
  editavel: Boolean,
  detalhe: { type: String, default: "" },
});
const emitir = defineEmits(["mudar"]);

const texto = ref(props.item.texto);
const novo = computed(() => texto.value.trim());
const mudou = computed(() => Boolean(novo.value) && novo.value !== props.item.texto);

function trocar() {
  if (mudou.value) emitir("mudar", { acao: "trocar", id: props.item.id, texto: novo.value });
}
</script>

<template>
  <li class="lembranca" :class="tipo">
    <span class="semente"></span>
    <div class="lembranca-corpo">
      <input v-if="editavel" v-model="texto" maxlength="150" :aria-label="`Texto do ${tipo}`" @keydown.enter="trocar">
      <span v-else>{{ item.texto }}</span>
      <small v-if="detalhe">{{ detalhe }}</small>
    </div>
    <template v-if="editavel">
      <button v-if="mudou" type="button" class="botao-icone guardar" title="Guardar a mudança" aria-label="Guardar a mudança" @click="trocar"><Icone nome="confirmar" /></button>
      <button type="button" class="botao-icone esquecer" title="Esquecer" aria-label="Esquecer" @click="emitir('mudar', { acao: 'esquecer', id: item.id })"><Icone nome="esquecer" /></button>
    </template>
  </li>
</template>
