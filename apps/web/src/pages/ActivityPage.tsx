import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { Panel } from '../components/Panel';

interface ActivityPageProps {
  data: OrbitDataState;
}

export function ActivityPage({ data }: ActivityPageProps) {
  const items = data.audit?.items ?? [];

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Activity / Audit Log</h1>
          <p>
            Histórico rastreável das operações executadas pela API, sem headers de autenticação ou
            campos secretos.
          </p>
        </div>
        <div className="orbit-page-actions">
          <Badge tone="neutral">storage: {data.audit?.storageMode ?? 'memory-dev'}</Badge>
        </div>
      </header>

      <Panel
        title="Eventos registrados"
        subtitle="Em modo local (Fase 1), os eventos ficam no buffer em memória do processo. Na Fase 2+, serão persistidos em audit_events no Cloudflare D1."
      >
        <div className="orbit-table-wrap">
          <table className="orbit-table">
            <thead>
              <tr>
                <th>Horário</th>
                <th>Ação</th>
                <th>Ator</th>
                <th>Resultado</th>
                <th>Detalhe</th>
              </tr>
            </thead>
            <tbody>
              {items.map((event) => (
                <tr key={event.id}>
                  <td className="mono" style={{ whiteSpace: 'nowrap', fontSize: '12px' }}>
                    {new Date(event.timestamp).toLocaleString('pt-BR')}
                  </td>
                  <td className="mono" style={{ fontSize: '12px', color: 'var(--orbit-text)' }}>
                    {event.action}
                  </td>
                  <td>{event.actor}</td>
                  <td>
                    <Badge
                      tone={
                        event.outcome === 'ok'
                          ? 'ok'
                          : event.outcome === 'blocked'
                            ? 'error'
                            : 'neutral'
                      }
                    >
                      {event.outcome}
                    </Badge>
                  </td>
                  <td>{event.detail}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ color: 'var(--orbit-text-muted)' }}>
                    Nenhum evento retornado pela API ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
