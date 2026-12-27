export type IntegrationId =
  | 'github'
  | 'gemini'
  | 'obitotech'
  | 'omegatech'
  | 'cloudflare'
  | 'execution-broker';

export type ConnectionState = 'connected' | 'configured' | 'disconnected' | 'blocked';

export interface IntegrationDescriptor {
  id: IntegrationId;
  name: string;
  category: 'scm' | 'ai-model' | 'api-catalog' | 'infrastructure' | 'sandbox';
  description: string;
  requiredEnvVars: readonly string[];
  optionalEnvVars: readonly string[];
  docsUrl: string;
  targetPhase: string;
  notes?: string;
}

export const INTEGRATION_DESCRIPTORS: readonly IntegrationDescriptor[] = [
  {
    id: 'github',
    name: 'GitHub',
    category: 'scm',
    description: 'Conexão oficial via GitHub App ou OAuth com escopo mínimo para inventário, branches e PRs.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://docs.github.com/en/rest',
    targetPhase: 'Fase 2',
  },
  {
    id: 'gemini',
    name: 'Gemini / Google AI Studio',
    category: 'ai-model',
    description: 'Provedor primário do ModelProviderRegistry com identificador de modelo configurável.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://aistudio.google.com/docs',
    targetPhase: 'Fase 4',
  },
  {
    id: 'obitotech',
    name: 'ObitoTech APIs',
    category: 'api-catalog',
    description: 'Catálogo de APIs públicas disponível no API Registry, sem chave.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://obitotechapis.devs.surf/',
    targetPhase: 'Disponível',
  },
  {
    id: 'omegatech',
    name: 'OmegaTech APIs',
    category: 'api-catalog',
    description: 'Catálogo de APIs públicas disponível no API Registry, sem chave.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://api.omegatech.app/api.html',
    targetPhase: 'Disponível',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Platform',
    category: 'infrastructure',
    description: 'Workers, D1, R2, Queues e Workflows para execução edge e persistência escalável.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://developers.cloudflare.com/',
    targetPhase: 'Fase 2 / Fase 8',
    notes: 'Esquema SQL D1 inicial pronto em apps/api/migrations/0001_initial_schema.sql.',
  },
  {
    id: 'execution-broker',
    name: 'ExecutionBroker',
    category: 'sandbox',
    description: 'Camada de isolamento para executar código e testes fora do Worker principal.',
    requiredEnvVars: [],
    optionalEnvVars: [],
    docsUrl: 'https://docs.github.com/en/actions',
    targetPhase: 'Fase 5',
    notes: 'Permanece desativado (disabled) até a configuração de runners isolados.',
  },
] as const;

export interface IntegrationStatus {
  id: IntegrationId;
  name: string;
  category: IntegrationDescriptor['category'];
  description: string;
  state: ConnectionState;
  stateLabel: 'conectado' | 'configurado (aguardando validação)' | 'não conectado' | 'documentação bloqueada';
  missingEnvVars: string[];
  configuredEnvVars: string[];
  docsUrl: string;
  targetPhase: string;
  notes?: string;
}
