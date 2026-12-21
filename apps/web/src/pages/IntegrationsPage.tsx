import { ExternalLink, Shield } from 'lucide-react';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { Panel } from '../components/Panel';

interface IntegrationsPageProps {
  data: OrbitDataState;
}

export function IntegrationsPage({ data }: IntegrationsPageProps) {
  const items = data.integrations?.items ?? [];

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Integrations</h1>
          <p>
            Diagnóstico real de conectores baseado apenas na presença booleana das variáveis de
            ambiente no backend. Nenhum segredo é exibido no navegador.
          </p>
        </div>
      </header>

      <div className="orbit-card-grid">
        {items.map((item) => {
          const tone =
            item.state === 'connected'
              ? 'ok'
              : item.state === 'configured'
                ? 'warn'
                : item.state === 'blocked'
                  ? 'error'
                  : 'neutral';
          return (
            <Panel
              key={item.id}
              title={item.name}
              subtitle={`Previsto: ${item.targetPhase}`}
              action={<Badge tone={tone}>{item.stateLabel}</Badge>}
            >
              <p style={{ fontSize: '13px', color: 'var(--orbit-text-secondary)', marginBottom: '12px' }}>
                {item.description}
              </p>

              {item.notes && (
                <p
                  style={{
                    fontSize: '12px',
                    color: 'var(--orbit-text)',
                    background: 'hsla(0 0% 100% / 0.04)',
                    border: '1px solid var(--orbit-glass-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '9px 11px',
                    marginBottom: '12px',
                  }}
                >
                  {item.notes}
                </p>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                {item.configuredEnvVars.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--orbit-ok)' }}>Presentes:</span>
                    {item.configuredEnvVars.map((envVar) => (
                      <span key={envVar} className="orbit-code-chip">
                        {envVar}
                      </span>
                    ))}
                  </div>
                )}

                {item.missingEnvVars.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--orbit-text-muted)' }}>Pendentes:</span>
                    {item.missingEnvVars.map((envVar) => (
                      <span key={envVar} className="orbit-code-chip">
                        {envVar}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <a
                href={item.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="orbit-ext-link"
              >
                Documentação oficial
                <ExternalLink size={12} />
              </a>
            </Panel>
          );
        })}
      </div>

      <Panel>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <Shield size={16} style={{ color: 'var(--orbit-accent)', flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '12px', color: 'var(--orbit-text-secondary)' }}>
            Configure variáveis localmente usando <code className="orbit-code-chip">.env</code> (ignorado
            pelo Git) a partir de <code className="orbit-code-chip">.env.example</code>. Em produção na
            Cloudflare, utilize exclusivamente <code className="orbit-code-chip">wrangler secret put</code>.
            Nunca cole chaves em chats de IA.
          </p>
        </div>
      </Panel>
    </>
  );
}
