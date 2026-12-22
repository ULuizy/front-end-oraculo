# Tela web do Oráculo

Só a tela. O servidor fica em `E:\LLM` e entrega estes arquivos.
Para usar (usuários, servidor e túnel), veja "Chat pela web" em `E:\LLM\README.md`.

```
index.html      estrutura e ícones (SVG) do chat
admin.html      tela de administração (/admin): usa só base.css, admin.css, base.js e admin.js
css/base.css      cores, medidas, vidro, botões e campos (comece por aqui para mudar o visual)
css/alma.css      céu e núcleo da alma
css/entrada.css   login, cadastro e troca de senha
css/conversa.css  topo, tela inicial, conversa, texto formatado e caixa de pergunta
css/painel.css    painel Núcleo (alma e memória)
css/trilho.css    barra da esquerda, menu da conta e gaveta do celular
css/admin.css     tela de administração
js/base.js        utilidades: $, criar, icone, botao, chamar, avisar
js/texto.js       markdown simples para nós do DOM (formatar, secoes)
js/alma.js        a alma animada; ajustes de intensidade em AJUSTES e ESTADOS
js/conversa.js    respostas, caixa de pergunta, comandos "/" e modo quieto
js/painel.js      painel Núcleo
js/trilho.js      barra da esquerda: menu da conta e gaveta do celular
js/admin.js       tela de administração (contas, ficha, memória, convites)
js/conta.js       entrar, criar conta, senha, sair e o começo de tudo (carrega por último)
```

Regras: todo texto entra por `textContent` (nunca `innerHTML`), sem `style=""` no HTML e sem
arquivos de fora (a CSP do servidor bloqueia). Arquivo novo precisa entrar em `ESTILOS` ou
`SCRIPTS` no `app/web.py`, senão o servidor não o entrega.

`fonte.ttf` e `fonte-licenca.txt` eram da versão em pixel art e não são mais usados.
