import {
  Activity,
  AlertTriangle,
  Bot,
  FolderGit2,
  ListChecks,
  PlugZap,
  ShieldCheck,
  TerminalSquare,
} from 'lucide-react';
import { NAV_ITEMS, type NavItem } from '@orbit/shared';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';

interface OverviewPageProps {
  data: OrbitDataState;
  onNavigate: (item: NavItem) => void;
}

export function OverviewPage({ data, onNavigate }: OverviewPageProps) {
  const { status, integrations, audit, loading } = data;

  const findNav = (id: NavItem['id']) => NAV_ITEMS.find((item) => item.id === id)!;

  const metrics = status?.metrics;
  const intSummary = status?.integrationsSummary;

  const kpis = [
    {
      label: 'Repositórios conectados',
      value: metrics?.connectedRepositories ?? 0,
      note: 'Aguardando GitHub (Fase 2)',
      icon: <FolderGit2 size={15} />,
    },
    {
      label: 'Projetos com falha',
      value: metrics?.failingProjects ?? 0,
      note: `${metrics?.healthyProjects ?? 0} saudáveis · ${metrics?.warningProjects ?? 0} alertas`,
      icon: <AlertTriangle size={15} />,
    },
    {
      label: 'Tarefas em execução',
      value: metrics?.activeTasks ?? 0,
      note: `${metrics?.completedTasks ?? 0} concluídas`,
      icon: <ListChecks size={15} />,
    },
    {
      label: 'Agentes ativos',
      value: metrics?.activeAgents ?? 0,
      note: `${status?.agents.length ?? 7} perfis registrados`,
      icon: <Bot size={15} />,
    },
  ];

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Visão geral operacional</h1>
          <p>
            Fundação do ORBIT ativa em modo local. Todos os indicadores abaixo refletem o estado
            real da API, sem dados simulados ou conexões fictícias.
          </p>
        </div>
        <div className="orbit-page-actions">
          <button
            type="button"
            className="orbit-btn"
            onClick={() => onNavigate(findNav('integrations'))}
          >
            <PlugZap size={15} />
            Ver integrações
          </button>
          <button
            type="button"
            className="orbit-btn orbit-btn-primary"
            onClick={() => onNavigate(findNav('command-center'))}
          >
            <TerminalSquare size={15} />
            Command Center
          </button>
        </div>
      </header>

      <section className="orbit-kpi-grid" aria-label="Indicadores reais do sistema">
        {kpis.map((kpi) => (
          <article key={kpi.label} className="orbit-kpi-card">
            <div className="orbit-kpi-label">
              <span>{kpi.label}</span>
              <span aria-hidden="true" style={{ color: 'var(--orbit-text-muted)' }}>
                {kpi.icon}
              </span>
            </div>
            <div className="orbit-kpi-value">
              {loading ? <div className="orbit-skeleton" style={{ width: '48px', height: '28px' }} /> : kpi.value}
            </div>
            <div className="orbit-kpi-note">{kpi.note}</div>
          </article>
        ))}
      </section>

      <div className="orbit-two-col">
        <Panel
          title="Estado das integrações"
          subtitle={
            intSummary
              ? `${intSummary.connected} conectadas · ${intSummary.configured} configuradas · ${intSummary.disconnected} não conectadas · ${intSummary.blocked} bloqueadas`
              : 'Consultando conectores configurados...'
          }
          action={
            <button
              type="button"
              className="orbit-btn"
              onClick={() => onNavigate(findNav('integrations'))}
            >
              Detalhes
            </button>
          }
        >
          <div className="orbit-list">
            {(integrations?.items ?? []).map((item) => {
              const tone =
                item.state === 'connected'
                  ? 'ok'
                  : item.state === 'configured'
                    ? 'warn'
                    : item.state === 'blocked'
                      ? 'error'
                      : 'neutral';
              return (
                <div key={item.id} className="orbit-list-row">
                  <div className="orbit-list-main">
                    <div className="orbit-list-title">{item.name}</div>
                    <div className="orbit-list-desc">{item.description}</div>
                  </div>
                  <Badge tone={tone}>{item.stateLabel}</Badge>
                </div>
              );
            })}
            {!loading && (!integrations || integrations.items.length === 0) && (
              <p style={{ color: 'var(--orbit-text-muted)', fontSize: '13px' }}>
                Nenhum conector retornado pela API.
              </p>
            )}
          </div>
        </Panel>

        <Panel
          title="Atividade recente"
          subtitle="Eventos reais registrados pela API na sessão atual."
          action={
            <button
              type="button"
              className="orbit-btn"
              onClick={() => onNavigate(findNav('activity'))}
            >
              Audit Log
            </button>
          }
        >
          <div className="orbit-list">
            {(audit?.items ?? []).slice(0, 5).map((event) => (
              <div key={event.id} className="orbit-list-row">
                <div className="orbit-list-main">
                  <div className="orbit-list-title mono" style={{ fontSize: '12px' }}>
                    {event.action}
                  </div>
                  <div className="orbit-list-desc">{event.detail}</div>
                  <div className="orbit-list-meta">
                    <span className="orbit-code-chip">
                      {new Date(event.timestamp).toLocaleTimeString('pt-BR')}
                    </span>
                    <span className="orbit-code-chip">{event.storageMode}</span>
                  </div>
                </div>
                <Badge
                  tone={event.outcome === 'ok' ? 'ok' : event.outcome === 'blocked' ? 'error' : 'neutral'}
                >
                  {event.outcome}
                </Badge>
              </div>
            ))}
            {!loading && (!audit || audit.items.length === 0) && (
              <p style={{ color: 'var(--orbit-text-muted)', fontSize: '13px' }}>
                Sem eventos registrados nesta sessão.
              </p>
            )}
          </div>
        </Panel>
      </div>

      <div className="orbit-two-col">
        <Panel
          title="Últimas auditorias e deploys"
          subtitle="O histórico real aparecerá após conectar repositórios e Watchdog."
        >
          <EmptyState
            icon={<Activity size={18} />}
            title="Nenhuma auditoria ou deploy registrado"
            description="Na Fase 2 conectaremos o inventário GitHub. Na Fase 3 e Fase 7, o ORBIT executará auditorias de stack, testes e checagem de deploys."
          />
        </Panel>

        <Panel
          title="Alertas prioritários e custos"
          subtitle="Política de transparência operacional."
        >
          <EmptyState
            icon={<ShieldCheck size={18} />}
            title="Sem alertas ou consumo de API"
            description="Nenhum provedor de IA está conectado ou sendo cobrado. Quando chaves do Google AI Studio ou ObitoTech forem configuradas no backend, o uso real será monitorado aqui."
          />
        </Panel>
      </div>
    </>
  );
}
