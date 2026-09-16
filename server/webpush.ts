/**
 * Envio de notificação push do navegador, sem biblioteca nenhuma — só Web
 * Crypto, que o runtime dos Workers já tem embutido.
 *
 * Duas peças de protocolo, ambas de RFC:
 *
 * 1. VAPID (RFC 8292): assina um JWT curto provando que a mensagem vem do
 *    dono do site, não de qualquer um. É o "remetente verificado".
 * 2. aes128gcm (RFC 8291): criptografa o conteúdo da notificação — nome do
 *    cliente, horário — para que só o navegador do barbeiro, com a chave
 *    privada da inscrição dele, consiga ler. O servidor do Google/Firefox
 *    que entrega a mensagem nunca vê o texto.
 */

export type VapidConfig = {
  privateKey: JsonWebKey;
  publicKeyRaw: Uint8Array;
  subject: string;
};

export type PushSubscription = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

type WorkerEnv = Record<string, string | undefined>;

export function readVapidConfig(env: WorkerEnv): VapidConfig | null {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim();
  const privateKeyJson = env.VAPID_PRIVATE_KEY?.trim();
  const subject = env.VAPID_SUBJECT?.trim();

  if (!publicKey || !privateKeyJson || !subject) return null;

  try {
    return {
      privateKey: JSON.parse(privateKeyJson) as JsonWebKey,
      publicKeyRaw: fromBase64Url(publicKey),
      subject,
    };
  } catch {
    return null;
  }
}

/** O mesmo texto que vai no `applicationServerKey` do navegador. */
export function vapidPublicKey(config: VapidConfig) {
  return toBase64Url(config.publicKeyRaw);
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

function concatBytes(...parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

async function hmacSha256(keyBytes: Uint8Array, message: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", keyBytes as BufferSource, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, message as BufferSource);
  return new Uint8Array(signature);
}

/** Um único bloco de HKDF-Expand: suficiente porque nunca pedimos mais de 32 bytes. */
async function hkdfExpandOneBlock(prk: Uint8Array, info: Uint8Array, length: number) {
  const block = await hmacSha256(prk, concatBytes(info, new Uint8Array([1])));
  return block.slice(0, length);
}

/**
 * Assina o JWT que identifica o remetente. `aud` precisa ser a origem exata
 * do serviço de push do navegador (Firefox, Chrome/FCM, Edge...), que muda
 * por inscrição — por isso não dá para deixar fixo.
 */
async function signVapidJwt(config: VapidConfig, audience: string) {
  const header = { typ: "JWT", alg: "ES256" };
  const payload = {
    aud: audience,
    exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
    sub: config.subject,
  };

  const encode = (value: unknown) => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
  const signingInput = `${encode(header)}.${encode(payload)}`;

  const key = await crypto.subtle.importKey(
    "jwk",
    config.privateKey,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  // Web Crypto devolve a assinatura ECDSA já no formato raw (r||s) que o
  // JWS exige — sem isso teria que converter de DER na mão.
  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key,
    new TextEncoder().encode(signingInput),
  );

  return `${signingInput}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Criptografa o texto da notificação para só a inscrição de destino ler. */
async function encryptPayload(subscription: PushSubscription, plaintext: Uint8Array) {
  const uaPublicRaw = fromBase64Url(subscription.keys.p256dh);
  const authSecret = fromBase64Url(subscription.keys.auth);

  const uaPublicKey = await crypto.subtle.importKey(
    "raw",
    uaPublicRaw as BufferSource,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    [],
  );

  const ephemeral = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublicRaw = new Uint8Array(await crypto.subtle.exportKey("raw", ephemeral.publicKey));

  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "ECDH", public: uaPublicKey }, ephemeral.privateKey, 256),
  );

  // RFC 8291 §3.3 — os três HKDF em cadeia até chegar na chave e no nonce.
  const prkKey = await hmacSha256(authSecret, sharedSecret);
  const keyInfo = concatBytes(
    new TextEncoder().encode("WebPush: info\0"),
    uaPublicRaw,
    asPublicRaw,
  );
  const ikm = await hkdfExpandOneBlock(prkKey, keyInfo, 32);

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmacSha256(salt, ikm);

  const cek = await hkdfExpandOneBlock(prk, new TextEncoder().encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdfExpandOneBlock(prk, new TextEncoder().encode("Content-Encoding: nonce\0"), 12);

  // Delimitador 0x02 marca "único e último registro" — sem padding extra.
  const padded = concatBytes(plaintext, new Uint8Array([2]));

  const cekKey = await crypto.subtle.importKey("raw", cek as BufferSource, "AES-GCM", false, ["encrypt"]);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce as BufferSource }, cekKey, padded as BufferSource),
  );

  const recordSize = new Uint8Array(4);
  new DataView(recordSize.buffer).setUint32(0, 4096, false);

  // Cabeçalho aes128gcm: salt(16) + tamanho do registro(4) + tamanho da
  // chave pública embutida(1) + a chave pública efêmera(65) + o cifrado.
  return concatBytes(salt, recordSize, new Uint8Array([asPublicRaw.length]), asPublicRaw, ciphertext);
}

export type PushResult = { ok: true } | { ok: false; error: string; gone: boolean };

/**
 * Envia a notificação. `gone: true` quer dizer que a inscrição morreu (o
 * navegador foi desinstalado, o cache limpo) — vale apagar do banco.
 */
export async function sendPush(
  config: VapidConfig,
  subscription: PushSubscription,
  payload: { title: string; body: string; url: string },
): Promise<PushResult> {
  try {
    const audience = new URL(subscription.endpoint).origin;
    const jwt = await signVapidJwt(config, audience);
    const body = await encryptPayload(subscription, new TextEncoder().encode(JSON.stringify(payload)));

    const response = await fetch(subscription.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "aes128gcm",
        TTL: "86400",
        Authorization: `vapid t=${jwt}, k=${vapidPublicKey(config)}`,
      },
      body: body as BodyInit,
      signal: AbortSignal.timeout(5000),
    });

    if (response.ok) return { ok: true };

    const gone = response.status === 404 || response.status === 410;
    return { ok: false, error: `HTTP ${response.status}`, gone };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message.slice(0, 300) : "Falha de rede", gone: false };
  }
}
