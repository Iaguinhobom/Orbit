import { useEffect, useState } from 'react';
import { resolveNavSection, type NavItem } from '@orbit/shared';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useOrbitData } from './hooks/useOrbitData';
import { ActivityPage } from './pages/ActivityPage';
import { AgentsPage } from './pages/AgentsPage';
import { ApiRegistryPage } from './pages/ApiRegistryPage';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { MemoryPage } from './pages/MemoryPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TasksPage } from './pages/TasksPage';
import { WatchdogPage } from './pages/WatchdogPage';

export function App() {
  const [activeNav, setActiveNav] = useState<NavItem>(() =>
    resolveNavSection(window.location.pathname),
  );
  const data = useOrbitData();

  useEffect(() => {
    const onPopState = () => {
      setActiveNav(resolveNavSection(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title =
      activeNav.id === 'overview'
        ? 'ORBIT — Plataforma de Engenharia Autônoma'
        : `${activeNav.label} · ORBIT`;
  }, [activeNav]);

  const handleNavigate = (item: NavItem) => {
    setActiveNav(item);
    if (window.location.pathname !== item.path) {
      window.history.pushState({}, '', item.path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderPage = () => {
    switch (activeNav.id) {
      case 'overview':
        return <OverviewPage data={data} onNavigate={handleNavigate} />;
      case 'projects':
        return <ProjectsPage data={data} onNavigate={handleNavigate} />;
      case 'command-center':
        return <CommandCenterPage data={data} />;
      case 'agents':
        return <AgentsPage data={data} />;
      case 'tasks':
        return <TasksPage />;
      case 'watchdog':
        return <WatchdogPage />;
      case 'integrations':
        return <IntegrationsPage data={data} />;
      case 'api-registry':
        return <ApiRegistryPage />;
      case 'memory':
        return <MemoryPage />;
      case 'activity':
        return <ActivityPage data={data} />;
      case 'settings':
        return <SettingsPage data={data} />;
    }
  };

  return (
    <ErrorBoundary>
      <AppShell
        activeNav={activeNav}
        onNavigate={handleNavigate}
        apiHealthy={data.health?.status === 'ok'}
        apiLoading={data.loading}
        storageMode={data.health?.storageMode ?? 'memory-dev'}
        version={data.health?.version ?? '0.1.0'}
        emergencyPause={Boolean(data.status?.emergencyPause)}
        pauseReason={data.status?.pauseReason ?? null}
        pauseBusy={data.pauseBusy}
        refreshing={data.refreshing}
        onTogglePause={(paused) => void data.togglePause(paused)}
        onRefresh={() => void data.refresh()}
      >
        {data.error && (
          <div className="orbit-error-box" role="alert">
            <span style={{ fontSize: '13px' }}>{data.error}</span>
            <button
              type="button"
              className="orbit-btn"
              onClick={() => void data.refresh()}
            >
              Tentar novamente
            </button>
          </div>
        )}
        {renderPage()}
      </AppShell>
    </ErrorBoundary>
  );
}
