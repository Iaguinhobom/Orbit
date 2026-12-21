import { Activity } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';

const POLICY_STEPS = [
  '1. Reproduzir o problema com evidência objetiva',
  '2. Registrar causa provável e diferenciar suspeita de confirmado',
  '3. Criar branch isolada (nunca commitar direto na main)',
  '4. Preparar correção e adicionar teste de regressão',
  '5. Executar lint, typecheck, testes e build via ExecutionBroker',
  '6. Realizar revisão independente e abrir Pull Request',
];

export function WatchdogPage() {
  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Watchdog</h1>
          <p>
            Inspeção contínua de repositórios, workflows de CI/CD e disponibilidade HTTP de sites
            publicados, com separação clara entre suspeita, reproduzido, corrigido e validado.
          </p>
        </div>
      </header>

      <div className="orbit-two-col">
        <Panel
          title="Verificações agendadas e webhooks"
          subtitle="Ativação prevista para a Fase 7."
        >
          <EmptyState
            icon={<Activity size={18} />}
            title="Nenhum monitor configurado"
            description="Conecte repositórios na Fase 2 e cadastre URLs ou webhooks HMAC SHA-256 na Fase 7 para acompanhar regressões e quedas em tempo real."
          />
        </Panel>

        <Panel
          title="Política de correção automática"
          subtitle="Fluxo obrigatório antes de declarar qualquer bug resolvido."
        >
          <div className="orbit-list">
            {POLICY_STEPS.map((step) => (
              <div key={step} className="orbit-list-row">
                <span style={{ fontSize: '13px', color: 'var(--orbit-text-secondary)' }}>{step}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
