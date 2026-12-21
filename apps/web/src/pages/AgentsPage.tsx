import { Bot } from 'lucide-react';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { Panel } from '../components/Panel';

interface AgentsPageProps {
  data: OrbitDataState;
}

export function AgentsPage({ data }: AgentsPageProps) {
  const agents = data.status?.agents ?? [];

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Agents</h1>
          <p>
            Perfis especializados que compartilharão o mesmo orquestrador central, memória e
            controle de locks para evitar edições concorrentes.
          </p>
        </div>
        <div className="orbit-page-actions">
          <Badge tone={data.status?.emergencyPause ? 'error' : 'neutral'}>
            {data.status?.emergencyPause ? 'Todos pausados' : `${agents.length} registrados`}
          </Badge>
        </div>
      </header>

      <div className="orbit-card-grid-3">
        {agents.map((agent) => (
          <Panel
            key={agent.id}
            title={agent.name}
            subtitle={agent.title}
            action={
              <Badge tone={agent.state === 'paused' ? 'error' : 'neutral'}>
                {agent.state === 'paused' ? 'pausado' : agent.targetPhase}
              </Badge>
            }
          >
            <p style={{ fontSize: '13px', color: 'var(--orbit-text-secondary)', marginBottom: '12px' }}>
              {agent.responsibility}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {agent.tools.map((tool) => (
                <span key={tool} className="orbit-code-chip">
                  {tool}
                </span>
              ))}
            </div>
          </Panel>
        ))}
      </div>

      {agents.length === 0 && (
        <Panel>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--orbit-text-secondary)' }}>
            <Bot size={16} />
            <span>Aguardando resposta da API com o catálogo de agentes.</span>
          </div>
        </Panel>
      )}
    </>
  );
}
