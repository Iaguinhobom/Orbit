import { describe, expect, it } from 'vitest';
import type {
  AuditResponse,
  EmergencyPauseResponse,
  HealthResponse,
  IntegrationsResponse,
  ProjectsResponse,
  ReadinessResponse,
  SystemStatusResponse,
} from '@orbit/shared';
import { createOrbitApp } from '../src/app.js';
import { redactSensitiveFields } from '../src/lib/logger.js';

describe('ORBIT API (Fase 1)', () => {
  it('responde em GET /api/health com cabeçalhos de segurança', async () => {
    const app = createOrbitApp({ fallbackEnv: { ORBIT_ENV: 'development' } });
    const res = await app.request('/api/health');

    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('cache-control')).toBe('no-store');

    const body = (await res.json()) as HealthResponse;
    expect(body.status).toBe('ok');
    expect(body.service).toBe('orbit-api');
    expect(body.phase).toBe('phase-1-foundation');
    expect(body.storageMode).toBe('memory-dev');
    expect(body.emergencyPause).toBe(false);
  });

  it('responde em GET /api/health/ready indicando D1 não conectado localmente', async () => {
    const app = createOrbitApp();
    const res = await app.request('/api/health/ready');

    expect(res.status).toBe(200);
    const body = (await res.json()) as ReadinessResponse;
    expect(body.ready).toBe(true);
    expect(body.checks.database).toBe('not-bound-memory-mode');
  });

  it('não expõe valores secretos em GET /api/integrations', async () => {
    const secretSample = 'super-secret-value-never-expose';
    const app = createOrbitApp({
      fallbackEnv: {
        GEMINI_API_KEY: secretSample,
      },
    });
    const res = await app.request('/api/integrations');
    const rawText = await res.text();

    expect(res.status).toBe(200);
    expect(rawText).not.toContain(secretSample);

    const body = JSON.parse(rawText) as IntegrationsResponse;
    const gemini = body.items.find((item) => item.id === 'gemini');
    const github = body.items.find((item) => item.id === 'github');
    const obitotech = body.items.find((item) => item.id === 'obitotech');

    expect(gemini?.state).toBe('configured');
    expect(gemini?.configuredEnvVars).toContain('GEMINI_API_KEY');
    expect(github?.state).toBe('disconnected');
    expect(github?.stateLabel).toBe('não conectado');
    expect(obitotech?.state).toBe('blocked');
  });

  it('retorna inventário vazio honesto em GET /api/projects sem GitHub conectado', async () => {
    const app = createOrbitApp();
    const res = await app.request('/api/projects');
    expect(res.status).toBe(200);

    const body = (await res.json()) as ProjectsResponse;
    expect(body.items).toEqual([]);
    expect(body.githubConnected).toBe(false);
    expect(body.message).toContain('GitHub');
  });

  it('permite ativar e desativar pausa de emergência e registra auditoria', async () => {
    const app = createOrbitApp();

    const enableRes = await app.request('/api/system/pause', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paused: true, reason: 'Manutenção preventiva' }),
    });
    expect(enableRes.status).toBe(200);
    const enabled = (await enableRes.json()) as EmergencyPauseResponse;
    expect(enabled.emergencyPause).toBe(true);
    expect(enabled.pauseReason).toBe('Manutenção preventiva');

    const statusRes = await app.request('/api/system/status');
    const status = (await statusRes.json()) as SystemStatusResponse;
    expect(status.emergencyPause).toBe(true);
    expect(status.agents.every((a) => a.state === 'paused')).toBe(true);

    const disableRes = await app.request('/api/system/pause', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paused: false }),
    });
    expect(disableRes.status).toBe(200);
    const disabled = (await disableRes.json()) as EmergencyPauseResponse;
    expect(disabled.emergencyPause).toBe(false);

    const auditRes = await app.request('/api/audit');
    const audit = (await auditRes.json()) as AuditResponse;
    expect(audit.items.length).toBeGreaterThanOrEqual(3);
    expect(audit.items[0]?.action).toBe('system.emergency_pause.disabled');
  });

  it('rejeita payload inválido em POST /api/system/pause', async () => {
    const app = createOrbitApp();
    const res = await app.request('/api/system/pause', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paused: 'sim' }),
    });
    expect(res.status).toBe(400);
  });

  it('retorna 404 estruturado para rota inexistente', async () => {
    const app = createOrbitApp();
    const res = await app.request('/api/nao-existe');
    expect(res.status).toBe(404);
  });

  it('aplica CORS somente para origens permitidas', async () => {
    const app = createOrbitApp({
      fallbackEnv: { ORBIT_ALLOWED_ORIGINS: 'http://127.0.0.1:5173' },
    });

    const allowed = await app.request('/api/health', {
      headers: { Origin: 'http://127.0.0.1:5173' },
    });
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://127.0.0.1:5173');

    const denied = await app.request('/api/health', {
      headers: { Origin: 'https://malicious.example' },
    });
    expect(denied.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('redige campos sensíveis no logger', () => {
    const redacted = redactSensitiveFields({
      action: 'sync',
      authorization: 'Bearer abc',
      nested: {
        apiKey: 'secret-123',
        github_token: 'ghp_xxx',
        safe: 'ok',
      },
    }) as Record<string, unknown>;

    expect(redacted.authorization).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).apiKey).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).github_token).toBe('[REDACTED]');
    expect((redacted.nested as Record<string, unknown>).safe).toBe('ok');
  });
});
