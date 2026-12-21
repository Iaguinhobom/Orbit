import { PauseCircle, PlayCircle } from 'lucide-react';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { Panel } from '../components/Panel';

interface SettingsPageProps {
  data: OrbitDataState;
}

export function SettingsPage({ data }: SettingsPageProps) {
  const policies = data.status?.policies ?? [];
  const autoRules = policies.filter((p) => p.category === 'automatic');
  const approvalRules = policies.filter((p) => p.category === 'approval-required');
  const emergencyPause = Boolean(data.status?.emergencyPause);

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Settings</h1>
          <p>
            Políticas de autonomia operacional, limites de segurança e controle global de pausa de
            emergência.
          </p>
        </div>
      </header>

      <Panel
        title="Pausa global de emergência (Kill Switch)"
        subtitle="Interrompe imediatamente novas execuções e coloca todos os perfis de agentes em estado pausado."
        action={
          <Badge tone={emergencyPause ? 'error' : 'ok'}>
            {emergencyPause ? 'ativa' : 'inativa'}
          </Badge>
        }
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <p style={{ fontSize: '13px', color: 'var(--orbit-text-secondary)', maxWidth: '62ch' }}>
            Estado atual persistido em{' '}
            <code className="orbit-code-chip">{data.status?.storageMode ?? 'memory-dev'}</code>.
            {data.status?.pauseReason ? ` Último motivo: ${data.status.pauseReason}` : ''}
          </p>
          <button
            type="button"
            className={
              emergencyPause ? 'orbit-btn orbit-btn-primary' : 'orbit-btn orbit-btn-danger-outline'
            }
            disabled={data.pauseBusy || !data.health}
            onClick={() => void data.togglePause(!emergencyPause)}
          >
            {emergencyPause ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
            {emergencyPause ? 'Desativar pausa' : 'Ativar pausa de emergência'}
          </button>
        </div>
      </Panel>

      <div className="orbit-two-col">
        <Panel
          title="Permitido automaticamente"
          subtitle="Operações de baixo e médio risco dentro das políticas."
        >
          <div className="orbit-list">
            {autoRules.map((rule) => (
              <div key={rule.id} className="orbit-list-row">
                <div className="orbit-list-main">
                  <div className="orbit-list-title">{rule.title}</div>
                  <div className="orbit-list-desc">{rule.description}</div>
                </div>
                <Badge tone="ok">auto</Badge>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title="Exige aprovação explícita"
          subtitle="Bloqueios obrigatórios para proteger produção e segredos."
        >
          <div className="orbit-list">
            {approvalRules.map((rule) => (
              <div key={rule.id} className="orbit-list-row">
                <div className="orbit-list-main">
                  <div className="orbit-list-title">{rule.title}</div>
                  <div className="orbit-list-desc">{rule.description}</div>
                </div>
                <Badge tone="error">aprovação</Badge>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
