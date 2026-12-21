export type NavSectionId =
  | 'overview'
  | 'projects'
  | 'command-center'
  | 'agents'
  | 'tasks'
  | 'watchdog'
  | 'integrations'
  | 'api-registry'
  | 'memory'
  | 'activity'
  | 'settings';

export type NavGroup = 'Monitoramento' | 'Operação' | 'Infraestrutura' | 'Governança';

export interface NavItem {
  id: NavSectionId;
  label: string;
  subtitle: string;
  group: NavGroup;
  path: string;
  mobilePrimary?: boolean;
  mobileLabel?: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    subtitle: 'Estado operacional da plataforma e indicadores reais.',
    group: 'Monitoramento',
    path: '/',
    mobilePrimary: true,
    mobileLabel: 'Overview',
  },
  {
    id: 'watchdog',
    label: 'Watchdog',
    subtitle: 'Inspeção contínua, webhooks, CI/CD e saúde de sites.',
    group: 'Monitoramento',
    path: '/watchdog',
    mobilePrimary: true,
    mobileLabel: 'Watchdog',
  },
  {
    id: 'command-center',
    label: 'Command Center',
    subtitle: 'Comandos em linguagem natural transformados em planos verificáveis.',
    group: 'Operação',
    path: '/command-center',
    mobilePrimary: true,
    mobileLabel: 'Command',
  },
  {
    id: 'projects',
    label: 'Projects',
    subtitle: 'Inventário de repositórios autorizados, stacks detectadas e saúde.',
    group: 'Operação',
    path: '/projects',
    mobilePrimary: true,
    mobileLabel: 'Projects',
  },
  {
    id: 'agents',
    label: 'Agents',
    subtitle: 'Perfis especializados coordenados pelo orquestrador central.',
    group: 'Operação',
    path: '/agents',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    subtitle: 'Execuções, subtarefas, evidências de testes e Pull Requests.',
    group: 'Operação',
    path: '/tasks',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    subtitle: 'Estado real de conectores e variáveis obrigatórias.',
    group: 'Infraestrutura',
    path: '/integrations',
  },
  {
    id: 'api-registry',
    label: 'API Registry',
    subtitle: 'Catálogo de provedores, limites, custos informados e validação.',
    group: 'Infraestrutura',
    path: '/api-registry',
  },
  {
    id: 'memory',
    label: 'Memory',
    subtitle: 'Conhecimento estruturado por projeto com fonte e data.',
    group: 'Infraestrutura',
    path: '/memory',
  },
  {
    id: 'activity',
    label: 'Activity / Audit Log',
    subtitle: 'Registro rastreável de ações sem exposição de segredos.',
    group: 'Governança',
    path: '/activity',
  },
  {
    id: 'settings',
    label: 'Settings',
    subtitle: 'Políticas de autonomia, limites e controles de emergência.',
    group: 'Governança',
    path: '/settings',
  },
] as const;

export const NAV_GROUPS: readonly NavGroup[] = [
  'Monitoramento',
  'Operação',
  'Infraestrutura',
  'Governança',
];

export function resolveNavSection(pathname: string): NavItem {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const match = NAV_ITEMS.find((item) => item.path === normalized);
  return match ?? NAV_ITEMS[0]!;
}
