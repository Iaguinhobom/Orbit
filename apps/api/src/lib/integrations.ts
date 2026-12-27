import { INTEGRATION_DESCRIPTORS, type IntegrationStatus } from '@orbit/shared';

const CACHE_MS = 60_000;
let cached: { at: number; items: IntegrationStatus[] } | null = null;

// "Conectado" só quando o site do catálogo responde de verdade.
async function isReachable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3_000) });
    await response.body?.cancel();
    return response.ok;
  } catch {
    return false;
  }
}

export async function evaluateIntegrations(): Promise<IntegrationStatus[]> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.items;
  const items = await Promise.all(INTEGRATION_DESCRIPTORS.map(async (descriptor): Promise<IntegrationStatus> => {
    // Catálogos públicos não exigem chave; os demais ainda não foram implementados.
    const isCatalog = descriptor.category === 'api-catalog';
    const online = isCatalog && (await isReachable(descriptor.docsUrl));
    return {
      id: descriptor.id,
      name: descriptor.name,
      category: descriptor.category,
      description: descriptor.description,
      state: online ? 'connected' : 'disconnected',
      stateLabel: online ? 'conectado' : 'não conectado',
      missingEnvVars: [],
      configuredEnvVars: [],
      docsUrl: descriptor.docsUrl,
      targetPhase: descriptor.targetPhase,
      notes: descriptor.notes,
    };
  }));
  cached = { at: Date.now(), items };
  return items;
}
