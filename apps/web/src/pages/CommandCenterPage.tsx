import { useState, type FormEvent } from 'react';
import { Send, TerminalSquare } from 'lucide-react';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { Panel } from '../components/Panel';

const EXAMPLE_COMMANDS = [
  'Analise todos os meus projetos e me diga quais estão com problemas.',
  'Verifique se todos os meus sites estão funcionando.',
  'Investigue por que o último deploy falhou.',
  'Faça uma auditoria completa e me mostre um relatório.',
];

interface DraftPreview {
  command: string;
  createdAt: string;
  reason: string;
}

interface CommandCenterPageProps {
  data: OrbitDataState;
}

export function CommandCenterPage({ data }: CommandCenterPageProps) {
  const [command, setCommand] = useState('');
  const [preview, setPreview] = useState<DraftPreview | null>(null);

  const gemini = data.integrations?.items.find((item) => item.id === 'gemini');
  const isPaused = Boolean(data.status?.emergencyPause);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = command.trim();
    if (!trimmed) return;

    const reason = isPaused
      ? 'Pausa de emergência ativa: nenhuma execução de agente pode iniciar.'
      : 'O orquestrador de IA (Fase 4) ainda não está conectado. Configure GEMINI_API_KEY no backend quando avançarmos para a Fase 4.';

    setPreview({
      command: trimmed,
      createdAt: new Date().toISOString(),
      reason,
    });
  };

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Command Center</h1>
          <p>
            Interface para comandos em linguagem natural. O ORBIT transforma pedidos em planos
            executáveis somente quando um provedor de IA e o orquestrador estiverem ativos.
          </p>
        </div>
        <div className="orbit-page-actions">
          <Badge tone={gemini?.state === 'configured' ? 'warn' : 'neutral'}>
            {gemini?.stateLabel ?? 'não conectado'}
          </Badge>
        </div>
      </header>

      <Panel
        title="Novo comando"
        subtitle="Nenhum comando dispara ações reais nesta fase; pedidos enviados mostram o pré-requisito exato."
      >
        <form className="orbit-command-form" onSubmit={handleSubmit}>
          <label htmlFor="orbit-command-input" className="sr-only">
            Comando para o ORBIT
          </label>
          <textarea
            id="orbit-command-input"
            className="orbit-textarea"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Descreva a tarefa desejada para os seus projetos autorizados..."
          />
          <div className="orbit-command-footer">
            <span style={{ fontSize: '12px', color: 'var(--orbit-text-muted)' }}>
              Motor de orquestração: <span className="mono">Fase 4 (pendente)</span>
            </span>
            <button
              id="btn-command-submit"
              type="submit"
              className="orbit-btn orbit-btn-primary"
              disabled={!command.trim()}
            >
              <Send size={14} />
              Preparar plano
            </button>
          </div>
        </form>

        <div style={{ marginTop: '18px' }}>
          <div
            style={{
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--orbit-text-muted)',
              marginBottom: '8px',
            }}
          >
            Exemplos de uso previstos na visão do produto
          </div>
          <div className="orbit-suggestion-row">
            {EXAMPLE_COMMANDS.map((example) => (
              <button
                key={example}
                type="button"
                className="orbit-suggestion-chip"
                onClick={() => setCommand(example)}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      {preview && (
        <Panel
          title="Resultado da validação local"
          subtitle={`Registrado localmente em ${new Date(preview.createdAt).toLocaleTimeString('pt-BR')}`}
        >
          <div className="orbit-list">
            <div className="orbit-list-row">
              <div className="orbit-list-main">
                <div className="orbit-list-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TerminalSquare size={15} style={{ color: 'var(--orbit-accent)' }} />
                  Pedido capturado (não executado)
                </div>
                <div className="orbit-list-desc" style={{ marginTop: '6px' }}>
                  “{preview.command}”
                </div>
                <div className="orbit-list-desc" style={{ marginTop: '8px', color: 'var(--orbit-text)' }}>
                  {preview.reason}
                </div>
              </div>
              <Badge tone={isPaused ? 'error' : 'warn'}>
                {isPaused ? 'bloqueado' : 'aguardando Fase 4'}
              </Badge>
            </div>
          </div>
        </Panel>
      )}
    </>
  );
}
