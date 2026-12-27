import { FolderGit2, PlugZap } from 'lucide-react';
import { NAV_ITEMS, type NavItem } from '@orbit/shared';
import type { OrbitDataState } from '../hooks/useOrbitData';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { GitHubConnect } from '../components/GitHubConnect';
import { Panel } from '../components/Panel';

interface ProjectsPageProps {
  data: OrbitDataState;
  onNavigate: (item: NavItem) => void;
}

export function ProjectsPage({ data, onNavigate }: ProjectsPageProps) {
  const { projects } = data;
  const integrationsNav = NAV_ITEMS.find((item) => item.id === 'integrations')!;

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>Projects</h1>
          <p>
            Inventário unificado dos repositórios GitHub autorizados. Nenhum repositório externo é
            presumido ou exibido com dados inventados.
          </p>
        </div>
        <div className="orbit-page-actions">
          <GitHubConnect />
          <Badge tone={projects?.githubConnected ? 'ok' : 'neutral'}>
            {projects?.githubConnected ? 'GitHub conectado' : 'GitHub não conectado'}
          </Badge>
          <button
            type="button"
            className="orbit-btn"
            onClick={() => onNavigate(integrationsNav)}
          >
            <PlugZap size={15} />
            Configurar conexão
          </button>
        </div>
      </header>

      <Panel
        title="Repositórios sincronizados"
        subtitle={`Origem: /api/projects · Armazenamento: ${projects?.storageMode ?? 'memory-dev'}`}
      >
        {!projects || projects.items.length === 0 ? (
          <EmptyState
            icon={<FolderGit2 size={18} />}
            title="Nenhum repositório importado"
            description={
              projects?.message ??
              'Conecte sua conta GitHub (OAuth ou GitHub App com escopo mínimo) na Fase 2 para listar repositórios próprios, colaborações e organizações.'
            }
            action={
              <button
                type="button"
                className="orbit-btn orbit-btn-primary"
                onClick={() => onNavigate(integrationsNav)}
              >
                Ver requisitos do GitHub
              </button>
            }
          />
        ) : (
          <div className="orbit-table-wrap">
            <table className="orbit-table">
              <thead>
                <tr>
                  <th>Repositório</th>
                  <th>Branch padrão</th>
                  <th>Stack</th>
                  <th>Saúde</th>
                </tr>
              </thead>
              <tbody>
                {projects.items.map((repo) => (
                  <tr key={repo.id}>
                    <td>
                      <div className="orbit-list-title">{repo.fullName}</div>
                    </td>
                    <td className="mono">{repo.defaultBranch}</td>
                    <td>{repo.detectedStack.join(', ') || 'Não detectada'}</td>
                    <td>
                      <Badge
                        tone={
                          repo.health === 'healthy'
                            ? 'ok'
                            : repo.health === 'warning'
                              ? 'warn'
                              : repo.health === 'failing'
                                ? 'error'
                                : 'neutral'
                        }
                      >
                        {repo.health}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
