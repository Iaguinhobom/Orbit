import type { OrbitBindings } from '../config/env.js';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

/**
 * Sem ORBIT_PASSWORD, ações só são aceitas em endereço local.
 * Publicado sem senha, o ORBIT fica somente leitura.
 */
export async function isOwnerRequest(
  env: OrbitBindings,
  requestUrl: string,
  provided: string | undefined,
): Promise<boolean> {
  const expected = env.ORBIT_PASSWORD?.trim();
  if (!expected) return LOCAL_HOSTS.has(new URL(requestUrl).hostname);
  const [a, b] = await Promise.all([digest(expected), digest(provided ?? '')]);
  return a.reduce((diff, byte, i) => diff | (byte ^ b[i]!), 0) === 0;
}
