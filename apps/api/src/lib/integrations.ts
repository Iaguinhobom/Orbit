import {
  INTEGRATION_DESCRIPTORS,
  type IntegrationStatus,
} from '@orbit/shared';
import { hasNonEmptyEnvValue, type OrbitBindings } from '../config/env.js';

export function evaluateIntegrations(env: OrbitBindings): IntegrationStatus[] {
  const envRecord = env as Record<string, unknown>;

  return INTEGRATION_DESCRIPTORS.map((descriptor) => {
    const configuredEnvVars: string[] = [];
    const missingEnvVars: string[] = [];

    for (const key of descriptor.requiredEnvVars) {
      const value = typeof envRecord[key] === 'string' ? (envRecord[key] as string) : undefined;
      if (hasNonEmptyEnvValue(value)) {
        configuredEnvVars.push(key);
      } else {
        missingEnvVars.push(key);
      }
    }

    for (const key of descriptor.optionalEnvVars) {
      const value = typeof envRecord[key] === 'string' ? (envRecord[key] as string) : undefined;
      if (hasNonEmptyEnvValue(value)) {
        configuredEnvVars.push(key);
      }
    }

    if (descriptor.id === 'obitotech' && missingEnvVars.length > 0) {
      return {
        id: descriptor.id,
        name: descriptor.name,
        category: descriptor.category,
        description: descriptor.description,
        state: 'blocked',
        stateLabel: 'documentação bloqueada',
        missingEnvVars,
        configuredEnvVars,
        docsUrl: descriptor.docsUrl,
        targetPhase: descriptor.targetPhase,
        notes: descriptor.notes,
      };
    }

    const allRequiredPresent = missingEnvVars.length === 0;

    return {
      id: descriptor.id,
      name: descriptor.name,
      category: descriptor.category,
      description: descriptor.description,
      state: allRequiredPresent ? 'configured' : 'disconnected',
      stateLabel: allRequiredPresent
        ? 'configurado (aguardando validação)'
        : 'não conectado',
      missingEnvVars,
      configuredEnvVars,
      docsUrl: descriptor.docsUrl,
      targetPhase: descriptor.targetPhase,
      notes: descriptor.notes,
    };
  });
}
