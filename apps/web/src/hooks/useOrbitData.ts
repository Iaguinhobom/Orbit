import { useCallback, useEffect, useState } from 'react';
import type {
  AuditResponse,
  EmergencyPauseResponse,
  HealthResponse,
  IntegrationsResponse,
  ProjectsResponse,
  SystemStatusResponse,
} from '@orbit/shared';

let ownerPassword: string | null = null;

export interface OrbitDataState {
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  health: HealthResponse | null;
  status: SystemStatusResponse | null;
  integrations: IntegrationsResponse | null;
  projects: ProjectsResponse | null;
  audit: AuditResponse | null;
  pauseBusy: boolean;
  refresh: () => Promise<void>;
  togglePause: (paused: boolean, reason?: string) => Promise<void>;
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const send = (password: string | null) => fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(password ? { 'X-Orbit-Password': password } : {}),
      ...(init?.headers ?? {}),
    },
  });

  // A senha fica só na memória desta aba.
  let response = await send(ownerPassword);
  if (response.status === 401) {
    ownerPassword = window.prompt('Senha do ORBIT');
    if (ownerPassword) response = await send(ownerPassword);
  }

  if (!response.ok) {
    const failure = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(failure?.error?.message ?? `HTTP ${response.status} em ${url}`);
  }
  return (await response.json()) as T;
}

export function useOrbitData(): OrbitDataState {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pauseBusy, setPauseBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [status, setStatus] = useState<SystemStatusResponse | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationsResponse | null>(null);
  const [projects, setProjects] = useState<ProjectsResponse | null>(null);
  const [audit, setAudit] = useState<AuditResponse | null>(null);

  const loadAll = useCallback(async (isInitial: boolean) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);

    try {
      const [h, s, i, p, a] = await Promise.all([
        fetchJson<HealthResponse>('/api/health'),
        fetchJson<SystemStatusResponse>('/api/system/status'),
        fetchJson<IntegrationsResponse>('/api/integrations'),
        fetchJson<ProjectsResponse>('/api/projects'),
        fetchJson<AuditResponse>('/api/audit'),
      ]);
      setHealth(h);
      setStatus(s);
      setIntegrations(i);
      setProjects(p);
      setAudit(a);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Não foi possível consultar a API do ORBIT (${err.message}).`
          : 'Não foi possível consultar a API do ORBIT.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAll(true);
  }, [loadAll]);

  const togglePause = useCallback(
    async (paused: boolean, reason?: string) => {
      setPauseBusy(true);
      setError(null);
      try {
        await fetchJson<EmergencyPauseResponse>('/api/system/pause', {
          method: 'POST',
          body: JSON.stringify({ paused, reason }),
        });
        await loadAll(false);
      } catch (err) {
        setError(
          err instanceof Error
            ? `Falha ao alterar pausa de emergência (${err.message}).`
            : 'Falha ao alterar pausa de emergência.',
        );
      } finally {
        setPauseBusy(false);
      }
    },
    [loadAll],
  );

  return {
    loading,
    refreshing,
    error,
    health,
    status,
    integrations,
    projects,
    audit,
    pauseBusy,
    refresh: () => loadAll(false),
    togglePause,
  };
}
