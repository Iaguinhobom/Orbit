import { ScrollText } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';

export function MemoryPage() {
  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Memory</h1>
          <p>
            Base de conhecimento estruturada por projeto (decisões arquiteturais, convenções,
            riscos e incidentes) sempre acompanhada de fonte e data de verificação.
          </p>
        </div>
      </header>

      <Panel
        title="Registros de memória"
        subtitle="Tabela versionada pronta: project_memory."
      >
        <EmptyState
          icon={<ScrollText size={18} />}
          title="Memória vazia nesta fase"
          description="Após a conexão do GitHub (Fase 2) e do scanner seletivo (Fase 3), o ORBIT armazenará fatos verificáveis de cada repositório com referência exata de origem."
        />
      </Panel>
    </>
  );
}
