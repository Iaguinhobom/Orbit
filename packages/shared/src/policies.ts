export type PolicyCategory = 'automatic' | 'approval-required';

export interface AutonomyPolicyRule {
  id: string;
  category: PolicyCategory;
  title: string;
  description: string;
}

export const AUTONOMY_POLICIES: readonly AutonomyPolicyRule[] = [
  {
    id: 'auto-read-index',
    category: 'automatic',
    title: 'Leitura e indexação autorizadas',
    description: 'Analisar metadados, documentação e código apenas de repositórios conectados.',
  },
  {
    id: 'auto-reports',
    category: 'automatic',
    title: 'Relatórios e diagnósticos',
    description: 'Gerar auditorias com evidências, severidade e recomendações.',
  },
  {
    id: 'auto-isolated-branches',
    category: 'automatic',
    title: 'Branches de trabalho e PRs',
    description: 'Criar branches isoladas, commitar correções validadas e abrir Pull Requests.',
  },
  {
    id: 'auto-sandbox-tests',
    category: 'automatic',
    title: 'Testes em ambiente isolado',
    description: 'Executar lint, typecheck, testes e build via ExecutionBroker com limites.',
  },
  {
    id: 'auto-monitoring',
    category: 'automatic',
    title: 'Monitoramento contínuo',
    description: 'Verificar webhooks, workflows e disponibilidade HTTP registrada.',
  },
  {
    id: 'approval-merge-main',
    category: 'approval-required',
    title: 'Merge na branch padrão',
    description: 'Nunca fazer merge automático em main sem política explícita e validações aprovadas.',
  },
  {
    id: 'approval-prod-deploy',
    category: 'approval-required',
    title: 'Deploy em produção',
    description: 'Publicações em produção exigem autorização explícita do proprietário.',
  },
  {
    id: 'approval-destructive',
    category: 'approval-required',
    title: 'Exclusão de dados ou repositórios',
    description: 'Apagar branches protegidas, repositórios, backups ou registros exige confirmação.',
  },
  {
    id: 'approval-dns-billing',
    category: 'approval-required',
    title: 'DNS, credenciais e billing',
    description: 'Alterar domínios, rotacionar segredos ou modificar planos pagos exige aprovação.',
  },
  {
    id: 'approval-migrations',
    category: 'approval-required',
    title: 'Migrações irreversíveis',
    description: 'Alterações destrutivas de esquema de banco exigem backup e aprovação.',
  },
] as const;
