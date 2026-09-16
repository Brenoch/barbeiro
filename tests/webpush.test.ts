import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
import test from "node:test";
import { readVapidConfig, sendPush, vapidPublicKey, type VapidConfig } from "../server/webpush.ts";

function toBase64Url(bytes: Uint8Array) {
  return Buffer.from(bytes).toString("base64url");
}

/** Gera um par VAPID de verdade, do mesmo jeito que o script de instalação. */
async function generateVapidConfig(): Promise<VapidConfig> {
  const pair = await webcrypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const privateKey = (await webcrypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  const publicKeyRaw = new Uint8Array(await webcrypto.subtle.exportKey("raw", pair.publicKey));
  return { privateKey, publicKeyRaw, subject: "mailto:teste@bartdocorte.com.br" };
}

/** Simula uma inscrição de navegador de verdade — chave P-256 + segredo de 16 bytes. */
async function fakeBrowserSubscription(endpoint: string) {
  const pair = await webcrypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const p256dh = new Uint8Array(await webcrypto.subtle.exportKey("raw", pair.publicKey));
  const auth = webcrypto.getRandomValues(new Uint8Array(16));

  return {
    endpoint,
    keys: { p256dh: toBase64Url(p256dh), auth: toBase64Url(auth) },
  };
}

test("sem as três variáveis, o push fica desligado", () => {
  assert.equal(readVapidConfig({}), null);
  assert.equal(readVapidConfig({ VAPID_PUBLIC_KEY: "abc" }), null);
  assert.equal(readVapidConfig({ VAPID_PUBLIC_KEY: "abc", VAPID_PRIVATE_KEY: "{}" }), null);
  assert.equal(
    readVapidConfig({ VAPID_PUBLIC_KEY: "abc", VAPID_PRIVATE_KEY: "não é json", VAPID_SUBJECT: "mailto:a@b.com" }),
    null,
  );
});

test("com as três, lê a configuração certinha", async () => {
  const config = await generateVapidConfig();
  const env = {
    VAPID_PUBLIC_KEY: toBase64Url(config.publicKeyRaw),
    VAPID_PRIVATE_KEY: JSON.stringify(config.privateKey),
    VAPID_SUBJECT: config.subject,
  };

  const parsed = readVapidConfig(env);
  assert.ok(parsed);
  assert.equal(parsed.subject, config.subject);
  assert.deepEqual([...parsed.publicKeyRaw], [...config.publicKeyRaw]);
});

test("a chave pública exportada bate com a que foi gerada", async () => {
  const config = await generateVapidConfig();
  assert.equal(vapidPublicKey(config), toBase64Url(config.publicKeyRaw));
  // Ponto EC não comprimido: 0x04 + 32 bytes de X + 32 bytes de Y.
  assert.equal(config.publicKeyRaw.length, 65);
  assert.equal(config.publicKeyRaw[0], 4);
});

test("envia com sucesso: a mensagem real chega criptografada até o fetch", async () => {
  const config = await generateVapidConfig();
  const subscription = await fakeBrowserSubscription("https://fcm.googleapis.com/fcm/send/abc123");

  const originalFetch = globalThis.fetch;
  const captured: Array<{ url: string; init: RequestInit }> = [];

  globalThis.fetch = (async (url: string, init: RequestInit) => {
    captured.push({ url: String(url), init });
    return new Response(null, { status: 201 });
  }) as typeof fetch;

  try {
    const result = await sendPush(config, subscription, { title: "Novo agendamento", body: "Daniel às 18:00", url: "/barbeiro" });
    assert.deepEqual(result, { ok: true });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(captured.length, 1, "o mock de fetch deveria ter sido chamado exatamente uma vez");
  const [capturedRequest] = captured;
  const headers = capturedRequest.init.headers as Record<string, string>;
  assert.equal(headers["Content-Encoding"], "aes128gcm");
  assert.match(headers.Authorization, /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]+$/);

  // O corpo é o payload cifrado (RFC 8291): salt(16) + tamanho(4) + tamanho
  // da chave(1) + chave pública efêmera(65) + no mínimo 1 byte de conteúdo.
  const body = capturedRequest.init.body as Uint8Array;
  assert.ok(body.length > 16 + 4 + 1 + 65);
});

test("410 Gone marca a inscrição como morta, para o barbeiro não ficar preso nela", async () => {
  const config = await generateVapidConfig();
  const subscription = await fakeBrowserSubscription("https://fcm.googleapis.com/fcm/send/xyz");

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(null, { status: 410 })) as typeof fetch;

  try {
    const result = await sendPush(config, subscription, { title: "x", body: "y", url: "/barbeiro" });
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.gone, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("erro de rede não derruba a chamada, só reporta a falha", async () => {
  const config = await generateVapidConfig();
  const subscription = await fakeBrowserSubscription("https://fcm.googleapis.com/fcm/send/qwe");

  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("Falha simulada de rede");
  }) as typeof fetch;

  try {
    const result = await sendPush(config, subscription, { title: "x", body: "y", url: "/barbeiro" });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.gone, false);
      assert.match(result.error, /Falha simulada de rede/);
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});
