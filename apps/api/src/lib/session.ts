// Sessão sem banco: o cookie vai cifrado (AES-GCM) com chave derivada do segredo do GitHub App.
const encoder = new TextEncoder();

export interface Session {
  login: string;
  token: string;
  expiresAt: number;
}

async function deriveKey(secret: string): Promise<CryptoKey> {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(secret));
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

const toBase64 = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64 = (value: string) =>
  Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export async function sealSession(session: Session, secret: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await deriveKey(secret),
    encoder.encode(JSON.stringify(session)),
  );
  return `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`;
}

export async function openSession(value: string, secret: string): Promise<Session | null> {
  try {
    const [iv, data] = value.split('.');
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(iv!) },
      await deriveKey(secret),
      fromBase64(data!),
    );
    const session = JSON.parse(new TextDecoder().decode(plain)) as Session;
    return session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}
