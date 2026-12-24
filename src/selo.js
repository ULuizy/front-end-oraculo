// A senha sai daqui já cifrada, num token que serve uma vez só: nem a aba Rede nem o serviço do túnel a veem.
// O outro lado, com a explicação inteira: app/api/selo.py.

export const SECRETOS = ["senha", "atual", "nova", "convite", "token"]; // campos que nunca saem em texto puro
const USO = "oraculo senha v1";
const CURVA = { name: "ECDH", namedCurve: "P-256" };

const bytes = (texto) => new TextEncoder().encode(texto);
const emTexto = (dados) => btoa(String.fromCharCode(...new Uint8Array(dados))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const emBytes = (texto) => Uint8Array.from(atob(texto.replaceAll("-", "+").replaceAll("_", "/")), (letra) => letra.charCodeAt(0));

async function selar(senha, { chave, prazo }) {
  const { subtle } = crypto;
  const minha = await subtle.generateKey(CURVA, false, ["deriveBits"]);
  const dele = await subtle.importKey("raw", emBytes(chave), CURVA, false, []);
  const combinado = await subtle.deriveBits({ name: "ECDH", public: dele }, minha.privateKey, 256);
  const base = await subtle.importKey("raw", combinado, "HKDF", false, ["deriveKey"]);
  const cifrar = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(), info: bytes(USO) }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cifra = await subtle.encrypt({ name: "AES-GCM", iv, additionalData: bytes(prazo) }, cifrar, bytes(senha));
  return [prazo, ...[await subtle.exportKey("raw", minha.publicKey), iv, cifra].map(emTexto)].join(".");
}

export const temSegredo = (corpo) => SECRETOS.some((campo) => corpo?.[campo]);

/** O mesmo corpo, com cada segredo no lugar trocado pelo token dele. */
export async function corpoSelado(corpo, dados) {
  const selado = { ...corpo };
  for (const campo of SECRETOS) if (corpo[campo]) selado[campo] = await selar(corpo[campo], dados);
  return selado;
}
