// Lê o endereço de conexão que o provedor mostra e devolve os campos do formulário.
// Tudo acontece no navegador: o texto colado, que tem a senha, não vai a lugar nenhum daqui.

const TIPOS = { postgres: "postgresql", postgresql: "postgresql", mysql: "mysql", mariadb: "mysql", sqlserver: "sqlserver", mssql: "sqlserver" };
const abrir = (texto) => {
  try {
    return decodeURIComponent(texto);
  } catch {
    return texto; // um % solto na senha
  }
};
const comPorta = (texto) => {
  const [, host, porta] = texto.match(/^(.*?)(?:[:,](\d+))?$/);
  return { host, porta: porta ? Number(porta) : null };
};

/** "Server=...;Password=..." (o do Azure) em { chave: valor }, com as chaves em minúsculas. */
function pares(texto) {
  const achados = [...texto.matchAll(/([^=;]+)=(?:"((?:[^"]|"")*)"|'((?:[^']|'')*)'|([^;]*))(?:;|$)/g)];
  return Object.fromEntries(achados.map(([, chave, duplas, simples, puro]) => [
    chave.trim().toLowerCase(), duplas?.replaceAll('""', '"') ?? simples?.replaceAll("''", "'") ?? puro.trim()]));
}

function deUrl(texto) {
  // à mão, e não com URL(): senhas com #, / ou @ sem codificar são comuns nos painéis dos provedores
  const partes = texto.match(/^(?:jdbc:)?([a-z]+)(?:\+[a-z0-9]+)?:\/\/(?:(.*)@)?([^@/?;]+)(?:\/([^?;]*))?(?:[?;](.*))?$/i);
  const tipo = TIPOS[partes?.[1].toLowerCase()];
  if (!tipo) return null;
  const [, , entrada = "", servidor, banco = "", resto = ""] = partes;
  const dois = entrada.indexOf(":");
  const extras = pares(resto.replaceAll("&", ";"));
  return {
    tipo, ...comPorta(servidor), banco: abrir(banco) || extras.databasename || extras.database || "",
    usuario: abrir(dois < 0 ? entrada : entrada.slice(0, dois)) || extras.user || "",
    senha: (dois < 0 ? "" : abrir(entrada.slice(dois + 1))) || extras.password || "",
  };
}

function deAzure(texto) {
  const campos = pares(texto);
  const servidor = campos.server ?? campos["data source"] ?? campos.host;
  if (!servidor) return null;
  const { host, porta } = comPorta(servidor.replace(/^tcp:/i, ""));
  return {
    tipo: campos.server || campos["data source"] ? "sqlserver" : "postgresql", host, porta: porta ?? (Number(campos.port) || null),
    banco: campos["initial catalog"] ?? campos.database ?? "", usuario: campos["user id"] ?? campos.uid ?? campos.username ?? campos.user ?? "",
    senha: campos.password ?? campos.pwd ?? "",
  };
}

/** Os campos, ou null se o texto não é um endereço de conexão conhecido. */
export function lerEndereco(texto) {
  const limpo = texto.trim();
  return limpo.includes("://") ? deUrl(limpo) : deAzure(limpo);
}
