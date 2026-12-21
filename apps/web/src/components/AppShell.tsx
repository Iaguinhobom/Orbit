import { useState, type ReactNode } from 'react';
import {
  Activity,
  Bot,
  FolderGit2,
  History,
  LayoutDashboard,
  ListChecks,
  Menu,
  PauseCircle,
  PlayCircle,
  PlugZap,
  RefreshCw,
  ScrollText,
  Settings,
  ShieldAlert,
  TerminalSquare,
  Webhook,
  X,
} from 'lucide-react';
import {
  NAV_GROUPS,
  NAV_ITEMS,
  type NavItem,
  type NavSectionId,
} from '@orbit/shared';
import { OrbitMark } from './OrbitMark';

function NavIcon({ id }: { id: NavSectionId }) {
  const size = 16;
  switch (id) {
    case 'overview':
      return <LayoutDashboard size={size} />;
    case 'watchdog':
      return <Activity size={size} />;
    case 'command-center':
      return <TerminalSquare size={size} />;
    case 'projects':
      return <FolderGit2 size={size} />;
    case 'agents':
      return <Bot size={size} />;
    case 'tasks':
      return <ListChecks size={size} />;
    case 'integrations':
      return <PlugZap size={size} />;
    case 'api-registry':
      return <Webhook size={size} />;
    case 'memory':
      return <ScrollText size={size} />;
    case 'activity':
      return <History size={size} />;
    case 'settings':
      return <Settings size={size} />;
  }
}

interface AppShellProps {
  activeNav: NavItem;
  onNavigate: (item: NavItem) => void;
  apiHealthy: boolean;
  apiLoading: boolean;
  storageMode: string;
  version: string;
  emergencyPause: boolean;
  pauseReason: string | null;
  pauseBusy: boolean;
  refreshing: boolean;
  onTogglePause: (paused: boolean) => void;
  onRefresh: () => void;
  children: ReactNode;
}

export function AppShell({
  activeNav,
  onNavigate,
  apiHealthy,
  apiLoading,
  storageMode,
  version,
  emergencyPause,
  pauseReason,
  pauseBusy,
  refreshing,
  onTogglePause,
  onRefresh,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (item: NavItem) => {
    onNavigate(item);
    setDrawerOpen(false);
  };

  const apiDotState = apiLoading ? 'warn' : apiHealthy ? (emergencyPause ? 'error' : 'ok') : 'error';
  const apiText = apiLoading
    ? 'Verificando API'
    : apiHealthy
      ? emergencyPause
        ? 'Sistema pausado'
        : 'API online'
      : 'API indisponível';

  const mobilePrimaryItems = NAV_ITEMS.filter((item) => item.mobilePrimary);

  return (
    <div className="orbit-shell">
      <div
        className="orbit-backdrop"
        data-open={drawerOpen}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        className="orbit-sidebar"
        data-open={drawerOpen}
        aria-label="Navegação principal do ORBIT"
      >
        <div className="orbit-brand">
          <OrbitMark size={32} />
          <div className="orbit-brand-text">
            <span className="orbit-brand-name">ORBIT</span>
            <span className="orbit-brand-sub">Engenharia Autônoma</span>
          </div>
          <button
            type="button"
            className="orbit-menu-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setDrawerOpen(false)}
            aria-label="Fechar menu de navegação"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="orbit-nav-scroll">
          {NAV_GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group}>
                <div className="orbit-nav-group-label">{group}</div>
                <div className="orbit-nav-list">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      id={`nav-${item.id}`}
                      type="button"
                      className="orbit-nav-item"
                      data-active={activeNav.id === item.id}
                      aria-current={activeNav.id === item.id ? 'page' : undefined}
                      onClick={() => handleSelect(item)}
                    >
                      <NavIcon id={item.id} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="orbit-sidebar-footer">
          <div className="orbit-sidebar-footer-row">
            <span>Versão</span>
            <span className="mono">{version}</span>
          </div>
          <div className="orbit-sidebar-footer-row">
            <span>Persistência</span>
            <span className="mono">{storageMode}</span>
          </div>
          <div className="orbit-sidebar-footer-row">
            <span>Etapa</span>
            <span className="mono">Fase 1</span>
          </div>
        </div>
      </aside>

      <div className="orbit-main-wrap">
        <header className="orbit-topbar">
          <div className="orbit-topbar-left">
            <button
              id="btn-open-menu"
              type="button"
              className="orbit-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu de navegação"
            >
              <Menu size={18} />
            </button>
            <span className="orbit-topbar-title">{activeNav.label}</span>
          </div>

          <div className="orbit-topbar-right">
            <div className="orbit-api-pill" aria-live="polite">
              <span className="orbit-status-dot" data-state={apiDotState} />
              <span className="orbit-api-label">{apiText}</span>
            </div>

            <button
              id="btn-refresh-status"
              type="button"
              className="orbit-btn orbit-btn-icon"
              onClick={onRefresh}
              disabled={refreshing}
              title="Atualizar dados da API"
              aria-label="Atualizar dados da API"
            >
              <RefreshCw size={15} className={refreshing ? 'spin' : undefined} />
            </button>

            <button
              id="btn-emergency-pause"
              type="button"
              className={
                emergencyPause ? 'orbit-btn orbit-btn-primary' : 'orbit-btn orbit-btn-danger-outline'
              }
              disabled={pauseBusy || !apiHealthy}
              aria-label={emergencyPause ? 'Retomar sistema' : 'Pausa de emergência'}
              title={emergencyPause ? 'Retomar sistema' : 'Pausa de emergência'}
              onClick={() => onTogglePause(!emergencyPause)}
            >
              {emergencyPause ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
              <span className="orbit-pause-label-full">
                {emergencyPause ? 'Retomar sistema' : 'Pausa de emergência'}
              </span>
            </button>
          </div>
        </header>

        {emergencyPause && (
          <div className="orbit-pause-banner" role="alert">
            <div className="orbit-pause-banner-text">
              <ShieldAlert size={16} />
              <span>
                Pausa de emergência ativa.
                {pauseReason ? ` Motivo: ${pauseReason}` : ' Novas execuções estão bloqueadas.'}
              </span>
            </div>
            <button
              type="button"
              className="orbit-btn"
              disabled={pauseBusy}
              onClick={() => onTogglePause(false)}
            >
              Desativar pausa
            </button>
          </div>
        )}

        <main className="orbit-content">{children}</main>
      </div>

      <nav className="orbit-bottom-nav" aria-label="Atalhos rápidos móveis">
        {mobilePrimaryItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className="orbit-bottom-nav-item"
            data-active={activeNav.id === item.id}
            onClick={() => handleSelect(item)}
          >
            <NavIcon id={item.id} />
            <span>{item.mobileLabel ?? item.label}</span>
          </button>
        ))}
        <button
          type="button"
          className="orbit-bottom-nav-item"
          data-active={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={16} />
          <span>Menu</span>
        </button>
      </nav>
    </div>
  );
}
