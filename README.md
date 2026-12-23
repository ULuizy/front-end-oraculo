# Tela web do Oráculo

A tela, em **Vue 3**. O servidor (FastAPI) fica em `E:\LLM` e entrega a versão montada (`dist/`).
Para usar (usuários, servidor e túnel), veja "Chat pela web" em `E:\LLM\README.md`.

## Comandos (nesta pasta; precisa do Node 22.12 ou mais novo)

| Comando | O que faz |
|---|---|
| `npm install` | baixa as bibliotecas para `node_modules/` (uma vez) |
| `npm run build` | monta a tela em `dist/`: **rode depois de cada mudança** e recarregue a página |
| `npm run dev` | para programar: abre em <http://localhost:5173> e atualiza ao salvar (deixe o `web.bat` ligado) |
| `npm test` | testa o texto formatado e a leitura das respostas |

"Montar" é juntar os arquivos `.vue` em poucos arquivos que o navegador entende.

## Pastas

```
index.html            a página vazia onde o Vue entra
src/main.js           o começo de tudo
src/rotas.js          "/" (chat), "/admin" (administração) e "/empresa" (conta Empresa)
src/api.js            conversa com o servidor
src/texto.js          markdown simples, sem interpretar HTML
src/paginas/          Oraculo.vue, Administracao.vue e Empresa.vue
src/componentes/      as peças do chat; as da conta Empresa ficam em empresa/
src/admin/            a administração inteira (formato do admin do Django; o visual é o estilos/django.css)
src/estado/           os dados que as peças dividem: sessão, conversa, painel, empresa, recado
src/alma/             a íris e o céu: ajustes, olhar, núcleo, névoa, estrelas e efeitos
src/estilos/          CSS; comece pelo base.css (cores, medidas, vidro, botões)
src/luz.js            a luz que segue o mouse nas bordas
src/transicao.js      a viagem da íris entre as telas
src/icones.svg        todos os ícones
testes/               testes do npm test
```

Um arquivo `.vue` tem duas partes: `<script setup>` (o que a peça sabe e faz) e `<template>`
(o que aparece).

## Mudar o visual

- Cores e medidas: o começo de `src/estilos/base.css`.
- Intensidade e velocidade da íris e do céu: `AJUSTES` e `ESTADOS` em `src/alma/ajustes.js`.

## Regras

- A tela não pode pesar: só a íris principal se mexe, e o céu é desenhado pela placa de vídeo (WebGL),
  com a névoa bem pequena. Mudou o visual? Meça o uso da placa. Nada de `backdrop-filter` nem de animação CSS sem fim: pesam na placa de vídeo.
- Texto entra por `{{ }}` ou `TextoRico`; nunca `v-html`.
- Nada de CDN, fonte externa nem `style="..."` fixo: a proteção do servidor (CSP) bloqueia.
- Com movimento reduzido no Windows a íris fica mais lenta, mas nunca parada.
- Quem confere permissão é o servidor. Esconder um botão não protege nada.
