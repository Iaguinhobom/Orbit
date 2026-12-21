import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  AGENT_PROFILES,
  AUTONOMY_POLICIES,
  INTEGRATION_DESCRIPTORS,
} from '@orbit/shared';
import { App } from '../src/App';

function createMockFetch() {
  let emergencyPause = false;

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);

    if (url.endsWith('/api/health')) {
      return new Response(
        JSON.stringify({
          status: 'ok',
          service: 'orbit-api',
          version: '0.1.0',
          phase: 'phase-1-foundation',
          environment: 'development',
          timestamp: new Date().toISOString(),
          storageMode: 'memory-dev',
          emergencyPause,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/integrations')) {
      return new Response(
        JSON.stringify({
          items: INTEGRATION_DESCRIPTORS.map((d) => ({
            id: d.id,
            name: d.name,
            category: d.category,
            description: d.description,
            state: d.id === 'obitotech' ? 'blocked' : 'disconnected',
            stateLabel: d.id === 'obitotech' ? 'documentação bloqueada' : 'não conectado',
            missingEnvVars: [...d.requiredEnvVars],
            configuredEnvVars: [],
            docsUrl: d.docsUrl,
            targetPhase: d.targetPhase,
            notes: d.notes,
          })),
          timestamp: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/projects')) {
      return new Response(
        JSON.stringify({
          items: [],
          storageMode: 'memory-dev',
          githubConnected: false,
          message: 'GitHub ainda não está conectado.',
          timestamp: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/audit')) {
      return new Response(
        JSON.stringify({
          items: [
            {
              id: 'evt-1',
              timestamp: new Date().toISOString(),
              actor: 'system',
              action: 'api.initialized',
              resource: 'orbit-api',
              outcome: 'ok',
              detail: 'API iniciada em modo local (memória).',
              storageMode: 'memory-dev',
            },
          ],
          storageMode: 'memory-dev',
          timestamp: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/system/status')) {
      return new Response(
        JSON.stringify({
          service: 'orbit-api',
          version: '0.1.0',
          environment: 'development',
          storageMode: 'memory-dev',
          emergencyPause,
          pauseReason: emergencyPause ? 'Pausa de emergência acionada pelo proprietário.' : null,
          pauseUpdatedAt: emergencyPause ? new Date().toISOString() : null,
          metrics: {
            connectedRepositories: 0,
            healthyProjects: 0,
            warningProjects: 0,
            failingProjects: 0,
            activeTasks: 0,
            completedTasks: 0,
            activeAgents: 0,
            openAlerts: 0,
          },
          integrationsSummary: {
            total: 5,
            connected: 0,
            configured: 0,
            disconnected: 4,
            blocked: 1,
          },
          agents: AGENT_PROFILES.map((a) => ({
            ...a,
            state: emergencyPause ? 'paused' : a.state,
          })),
          policies: [...AUTONOMY_POLICIES],
          recentAudit: [],
          timestamp: new Date().toISOString(),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    if (url.endsWith('/api/system/pause') && init?.method === 'POST') {
      const payload = JSON.parse(String(init.body ?? '{}')) as { paused: boolean };
      emergencyPause = payload.paused;
      return new Response(
        JSON.stringify({
          emergencyPause,
          pauseReason: emergencyPause ? 'Pausa de emergência acionada pelo proprietário.' : null,
          pauseUpdatedAt: new Date().toISOString(),
          storageMode: 'memory-dev',
          auditEvent: {
            id: 'evt-2',
            timestamp: new Date().toISOString(),
            actor: 'owner',
            action: 'system.emergency_pause.enabled',
            resource: 'orbit-orchestrator',
            outcome: 'blocked',
            detail: 'Pausa alterada.',
            storageMode: 'memory-dev',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }

    return new Response('Not found', { status: 404 });
  });
}

describe('ORBIT Web App (Fase 1)', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    vi.stubGlobal('fetch', createMockFetch());
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('carrega Overview com estado real da API e exibe integrações não conectadas', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Visão geral operacional' })).toBeInTheDocument();
    expect(await screen.findByText('API online')).toBeInTheDocument();
    expect(screen.getAllByText('não conectado').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText('documentação bloqueada')).toBeInTheDocument();
  });

  it('navega entre seções principais e renderiza agentes e políticas', async () => {
    render(<App />);
    await screen.findByText('API online');

    fireEvent.click(screen.getByRole('button', { name: 'Agents' }));
    expect(await screen.findByRole('heading', { name: 'Agents' })).toBeInTheDocument();
    expect(screen.getByText('ORBIT CORE')).toBeInTheDocument();
    expect(screen.getByText('GUARDIAN')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(await screen.findByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Merge na branch padrão')).toBeInTheDocument();
  });

  it('aciona pausa de emergência via API e exibe banner de alerta', async () => {
    render(<App />);
    await screen.findByText('API online');

    fireEvent.click(screen.getByRole('button', { name: /Pausa de emergência/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Pausa de emergência ativa.');
    });
  });

  it('exibe validação honesta no Command Center sem simular execução real', async () => {
    render(<App />);
    await screen.findByText('API online');

    const sidebar = screen.getByLabelText('Navegação principal do ORBIT');
    const cmdBtn = sidebar.querySelector('#nav-command-center');
    expect(cmdBtn).not.toBeNull();
    fireEvent.click(cmdBtn!);
    const textarea = await screen.findByPlaceholderText(/Descreva a tarefa desejada/i);
    fireEvent.change(textarea, { target: { value: 'Analise meus projetos' } });
    fireEvent.click(screen.getByRole('button', { name: /Preparar plano/i }));

    expect(await screen.findByText('Pedido capturado (não executado)')).toBeInTheDocument();
    expect(screen.getByText(/orquestrador de IA \(Fase 4\)/i)).toBeInTheDocument();
  });
});
