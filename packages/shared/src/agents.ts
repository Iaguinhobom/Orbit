export type AgentRoleId =
  | 'orbit-core'
  | 'scout'
  | 'builder'
  | 'debugger'
  | 'qa'
  | 'deployer'
  | 'guardian';

export type AgentModuleState = 'standby' | 'paused' | 'phase-pending';

export interface AgentProfile {
  id: AgentRoleId;
  name: string;
  title: string;
  responsibility: string;
  allowedInPhase1: boolean;
  targetPhase: string;
  state: AgentModuleState;
  tools: readonly string[];
}

export const AGENT_PROFILES: readonly AgentProfile[] = [
  {
    id: 'orbit-core',
    name: 'ORBIT CORE',
    title: 'Orquestrador Central',
    responsibility: 'Recebe pedidos, mantém contexto, monta planos executáveis e distribui tarefas.',
    allowedInPhase1: false,
    targetPhase: 'Fase 4',
    state: 'phase-pending',
    tools: ['task-planner', 'policy-gate', 'memory-reader'],
  },
  {
    id: 'scout',
    name: 'SCOUT',
    title: 'Inventário e Arquitetura',
    responsibility: 'Inventaria repositórios autorizados, detecta stacks e identifica riscos técnicos.',
    allowedInPhase1: false,
    targetPhase: 'Fase 3',
    state: 'phase-pending',
    tools: ['repo-reader', 'stack-detector', 'config-auditor'],
  },
  {
    id: 'builder',
    name: 'BUILDER',
    title: 'Implementação',
    responsibility: 'Desenvolve funcionalidades e refatorações exclusivamente em branches isoladas.',
    allowedInPhase1: false,
    targetPhase: 'Fase 5',
    state: 'phase-pending',
    tools: ['execution-broker', 'branch-manager', 'pr-creator'],
  },
  {
    id: 'debugger',
    name: 'DEBUGGER',
    title: 'Investigação de Falhas',
    responsibility: 'Reproduz defeitos, analisa regressões e diferencia suspeita de causa validada.',
    allowedInPhase1: false,
    targetPhase: 'Fase 5',
    state: 'phase-pending',
    tools: ['log-analyzer', 'diff-inspector', 'repro-runner'],
  },
  {
    id: 'qa',
    name: 'QA',
    title: 'Verificação Independente',
    responsibility: 'Cria e executa testes automatizados e validações visuais antes de abrir PRs.',
    allowedInPhase1: false,
    targetPhase: 'Fase 5',
    state: 'phase-pending',
    tools: ['test-runner', 'typecheck', 'browser-smoke'],
  },
  {
    id: 'deployer',
    name: 'DEPLOYER',
    title: 'Releases e Homologação',
    responsibility: 'Prepara releases e deploys respeitando aprovações explícitas para produção.',
    allowedInPhase1: false,
    targetPhase: 'Fase 8',
    state: 'phase-pending',
    tools: ['release-builder', 'approval-check', 'rollback-plan'],
  },
  {
    id: 'guardian',
    name: 'GUARDIAN',
    title: 'Watchdog e Saúde',
    responsibility: 'Monitora disponibilidade HTTP, webhooks, workflows de CI e alertas de regressão.',
    allowedInPhase1: false,
    targetPhase: 'Fase 7',
    state: 'phase-pending',
    tools: ['webhook-verifier', 'http-probe', 'alert-router'],
  },
] as const;
