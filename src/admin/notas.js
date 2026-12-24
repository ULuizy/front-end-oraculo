// O que vale explicar no alto de cada lista.
export const NOTAS = {
  convites: "O código de um convite só aparece na hora em que ele é criado: o banco guarda apenas uma impressão dele.",
  administradores: "Por segurança, administrador só se cria no PC do Oráculo, com o código: usuarios.bat superusuario EMAIL. O mesmo comando gera outra senha para quem esqueceu; para tirar, usuarios.bat tirar-superusuario EMAIL.",
  filtros: "O que cada funcionário pode ver. Quem define é a própria empresa.",
  bancos: "Quem conecta e desconecta é a própria empresa. O endereço e a senha do banco não aparecem aqui.",
  inteligencias: "As empresas que usam uma IA da nuvem, com o token delas. As outras usam a IA deste servidor. O token não aparece aqui.",
};

// O que some, ou muda, junto com o que se apaga em cada seção.
export const AO_APAGAR = {
  contas: ["As memórias, os filtros e os papéis da conta", "Quem estiver usando a conta sai na hora"],
  empresas: ["Todas as contas da empresa, com as memórias, os filtros e os papéis delas", "Os convites e a conexão com o banco de dados (o banco da empresa em si não é tocado)", "A alma e as anotações da empresa, também as versões antigas (menos as da primeira empresa: são os textos do projeto)"],
  memorias: ["Nem o histórico de esquecidas guarda. Para só esquecer, use a ação “Esquecer”"],
  filtros: ["Quem tem outros filtros passa a ver MAIS dados; quem só tem este deixa de ver qualquer dado"],
  bancos: ["Se é o banco de hoje, a empresa fica desconectada (o banco dela em si não é tocado)", "Os funcionários da empresa voltam a não ver nenhum dado, até a empresa liberar de novo"],
  inteligencias: ["O token guardado: a empresa volta para a IA deste servidor na hora"],
};
