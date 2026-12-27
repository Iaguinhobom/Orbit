import type { CatalogEndpoint, CatalogRunResponse } from '@orbit/shared';

// Os hosts são fixos: o cliente nunca escolhe para onde o Worker faz a requisição.
const BASE_URLS = {
  obitotech: 'https://obitotechapis.devs.surf',
  omegatech: 'https://api.omegatech.app',
} as const;

const MAX_BODY = 100_000;
const TIMEOUT_MS = 20_000;

export function buildCatalogUrl(
  endpoint: CatalogEndpoint,
  values: Record<string, unknown>,
): { url: URL } | { error: string } {
  let path = endpoint.path;
  const query = new URLSearchParams();
  const pathNames = [...path.matchAll(/:(\w+)/g)].map((match) => match[1]!);

  for (const name of pathNames) {
    const value = String(values[name] ?? '').trim();
    if (!value || value === '.' || value === '..') return { error: `Informe "${name}".` };
    path = path.replace(`:${name}`, encodeURIComponent(value));
  }

  for (const param of endpoint.params) {
    if (pathNames.includes(param.name)) continue;
    const value = String(values[param.name] ?? '').trim();
    if (value) query.set(param.name, value);
  }

  const url = new URL(path, BASE_URLS[endpoint.source]);
  query.forEach((value, key) => url.searchParams.set(key, value));
  return { url };
}

export async function runCatalogEndpoint(url: URL): Promise<CatalogRunResponse> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const contentType = response.headers.get('content-type') ?? '';
  const isText = /json|text|xml/i.test(contentType);
  let body: string | null = null;
  let truncated = false;

  if (isText && response.body) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    while (text.length <= MAX_BODY) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
    }
    truncated = text.length > MAX_BODY;
    body = text.slice(0, MAX_BODY);
    await reader.cancel();
  } else {
    await response.body?.cancel();
  }

  return { ok: response.ok, status: response.status, contentType, url: url.href, body, truncated };
}
