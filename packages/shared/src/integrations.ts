export type IntegrationId =
  | 'github'
  | 'gemini'
  | 'obitotech'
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
    requiredEnvVars: ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'],
    optionalEnvVars: ['GITHUB_APP_ID', 'GITHUB_WEBHOOK_SECRET'],
    docsUrl: 'https://docs.github.com/en/rest',
    targetPhase: 'Fase 2',
  },
  {
    id: 'gemini',
    name: 'Gemini / Google AI Studio',
    category: 'ai-model',
    description: 'Provedor primário do ModelProviderRegistry com identificador de modelo configurável.',
    requiredEnvVars: ['GEMINI_API_KEY'],
    optionalEnvVars: ['GEMINI_MODEL'],
    docsUrl: 'https://aistudio.google.com/docs',
    targetPhase: 'Fase 4',
  },
  {
    id: 'obitotech',
    name: 'ObitoTech API Registry',
    category: 'api-catalog',
    description: 'Catálogo externo de APIs auxiliares sujeito a auditoria documental completa antes da ativação.',
    requiredEnvVars: ['OBITOTECH_BASE_URL', 'OBITOTECH_API_KEY'],
    optionalEnvVars: [],
    docsUrl: 'https://obitotechapis.devs.surf/',
    targetPhase: 'Fase 6',
    notes:
      'Acesso automatizado à documentação retornou indisponível em 2026-12-21. Nenhum endpoint foi inventado.',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Platform',
    category: 'infrastructure',
    description: 'Workers, D1, R2, Queues e Workflows para execução edge e persistência escalável.',
    requiredEnvVars: ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'],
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
    requiredEnvVars: ['ORBIT_EXECUTION_DRIVER'],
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
