import { ListChecks } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';

export function TasksPage() {
  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Tasks</h1>
          <p>
            Acompanhamento de tarefas com ID, agente responsável, plano, arquivos alterados, logs de
            testes, custo informado e links de Pull Request.
          </p>
        </div>
      </header>

      <Panel
        title="Fila de execução"
        subtitle="Esquema SQL pronto em tasks, task_steps e agent_runs."
      >
        <EmptyState
          icon={<ListChecks size={18} />}
          title="Nenhuma tarefa registrada"
          description="A criação e execução persistente de tarefas será ativada na Fase 4 (Orquestrador) e Fase 5 (ExecutionBroker isolado)."
        />
      </Panel>
    </>
  );
}
