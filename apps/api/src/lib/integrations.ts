import { INTEGRATION_DESCRIPTORS, type IntegrationStatus } from '@orbit/shared';

export function evaluateIntegrations(): IntegrationStatus[] {
  return INTEGRATION_DESCRIPTORS.map((descriptor) => {
    // Catálogos públicos não exigem chave; os demais ainda não foram implementados.
    const isCatalog = descriptor.category === 'api-catalog';
    return {
      id: descriptor.id,
      name: descriptor.name,
      category: descriptor.category,
      description: descriptor.description,
      state: isCatalog ? 'configured' : 'disconnected',
      stateLabel: isCatalog ? 'configurado (aguardando validação)' : 'não conectado',
      missingEnvVars: [],
      configuredEnvVars: [],
      docsUrl: descriptor.docsUrl,
      targetPhase: descriptor.targetPhase,
      notes: descriptor.notes,
    };
  });
}
