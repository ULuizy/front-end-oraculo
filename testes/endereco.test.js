// O endereço de conexão colado na página Empresa. Para rodar: npm test

import assert from "node:assert/strict";
import { test } from "node:test";
import { lerEndereco } from "../src/endereco.js";

test("endereços como os provedores mostram", () => {
  assert.deepEqual(lerEndereco(" postgresql://ana:se%40nha@db.x.supabase.co:5432/postgres?sslmode=require "),
    { tipo: "postgresql", host: "db.x.supabase.co", porta: 5432, banco: "postgres", usuario: "ana", senha: "se@nha" });
  assert.deepEqual(lerEndereco("mysql://ana:x@h.com/loja"), { tipo: "mysql", host: "h.com", porta: null, banco: "loja", usuario: "ana", senha: "x" });
  assert.deepEqual(lerEndereco("jdbc:sqlserver://h.com:1433;databaseName=loja;user=ana;password=x"),
    { tipo: "sqlserver", host: "h.com", porta: 1433, banco: "loja", usuario: "ana", senha: "x" });
  assert.deepEqual(lerEndereco('Server=tcp:h.database.windows.net,1433;Initial Catalog=loja;User ID=ana;Password="a;b=c";Encrypt=True;'),
    { tipo: "sqlserver", host: "h.database.windows.net", porta: 1433, banco: "loja", usuario: "ana", senha: "a;b=c" });
});

test("senha com símbolos sem codificar, e texto que não é endereço", () => {
  assert.equal(lerEndereco("postgres://ana:a#b/c@d%@h.com:6543/x").senha, "a#b/c@d%");
  assert.equal(lerEndereco("postgres://ana:a#b/c@d%@h.com:6543/x").host, "h.com");
  for (const texto of ["", "oi", "https://site.com/x", "banco.com"]) assert.equal(lerEndereco(texto), null);
});
