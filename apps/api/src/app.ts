import { Hono } from 'hono';
import { cors } from 'hono/cors';
import {
  AGENT_PROFILES,
  AUTONOMY_POLICIES,
  type ApiErrorResponse,
  type AuditResponse,
  type EmergencyPauseRequest,
  type EmergencyPauseResponse,
  type HealthResponse,
  type IntegrationsResponse,
  type ProjectsResponse,
  type ReadinessResponse,
  type SystemStatusResponse,
} from '@orbit/shared';
import {
  resolveAllowedOrigins,
  resolveEnvironment,
  type OrbitBindings,
} from './config/env.js';
import { CATALOG } from './catalog/data.js';
import { buildCatalogUrl, runCatalogEndpoint } from './catalog/run.js';
import {
  isGitHubConfigured,
  listProjects,
  readSession,
  registerAuthRoutes,
} from './lib/github.js';
import { evaluateIntegrations } from './lib/integrations.js';
import { logEvent } from './lib/logger.js';
import {
  createRuntimeState,
  recordAuditEvent,
  type RuntimeState,
} from './lib/state.js';

export const ORBIT_API_VERSION = '0.1.0';

export interface CreateAppOptions {
  initialState?: RuntimeState;
  fallbackEnv?: OrbitBindings;
}

export function createOrbitApp(options: CreateAppOptions = {}) {
  const state = options.initialState ?? createRuntimeState('memory-dev');
  const app = new Hono<{ Bindings: OrbitBindings }>();

  const readEnv = (bindings?: OrbitBindings): OrbitBindings => ({
    ...(options.fallbackEnv ?? {}),
    ...(bindings ?? {}),
  });

  // Security headers applied to all API responses
  app.use('*', async (c, next) => {
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (c.req.path.startsWith('/api/')) {
      c.header('Cache-Control', 'no-store');
    }
  });

  // Restrict CORS to explicitly configured origins
  app.use('/api/*', async (c, next) => {
    const allowedOrigins = resolveAllowedOrigins(readEnv(c.env));
    const corsMiddleware = cors({
      origin: (origin) => {
        if (!origin) return '';
        return allowedOrigins.includes(origin) ? origin : '';
      },
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Accept'],
      maxAge: 600,
    });
    return corsMiddleware(c, next);
  });

  registerAuthRoutes(app, readEnv);

  const integrationsFor = async (loggedIn: boolean) =>
    (await evaluateIntegrations()).map((item) =>
      item.id === 'github' && loggedIn
        ? { ...item, state: 'connected' as const, stateLabel: 'conectado' as const }
        : item,
    );

  app.get('/api/health', (c) => {
    const env = readEnv(c.env);
    const { storageMode } = state;
    const payload: HealthResponse = {
      status: 'ok',
      service: 'orbit-api',
      version: ORBIT_API_VERSION,
      phase: 'phase-1-foundation',
      environment: resolveEnvironment(env),
      timestamp: new Date().toISOString(),
      storageMode,
      emergencyPause: state.emergencyPause,
    };
    return c.json(payload, 200);
  });

  app.get('/api/health/ready', (c) => {
    const payload: ReadinessResponse = {
      ready: true,
      checks: {
        api: 'ok',
        database: 'not-bound-memory-mode',
        emergencyPause: state.emergencyPause ? 'active' : 'inactive',
      },
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 200);
  });

  app.get('/api/integrations', async (c) => {
    const session = await readSession(c, readEnv(c.env));
    const payload: IntegrationsResponse = {
      items: await integrationsFor(Boolean(session)),
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 200);
  });

  app.get('/api/projects', async (c) => {
    const session = await readSession(c, readEnv(c.env));
    let items: ProjectsResponse['items'] = [];
    let message = 'GitHub ainda não está conectado. Entre com GitHub para listar seus repositórios.';
    if (session) {
      try {
        items = await listProjects(session.token);
        message = 'Nenhum repositório liberado. Instale o GitHub App e escolha os repositórios.';
      } catch {
        message = 'Não foi possível consultar o GitHub agora.';
      }
    }
    const payload: ProjectsResponse = {
      items,
      storageMode: state.storageMode,
      githubConnected: Boolean(session),
      message,
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 200);
  });

  app.get('/api/audit', (c) => {
    const payload: AuditResponse = {
      items: state.auditEvents,
      storageMode: state.storageMode,
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 200);
  });

  app.get('/api/system/status', async (c) => {
    const env = readEnv(c.env);
    const { storageMode } = state;
    const integrations = await integrationsFor(Boolean(await readSession(c, env)));

    const payload: SystemStatusResponse = {
      service: 'orbit-api',
      version: ORBIT_API_VERSION,
      environment: resolveEnvironment(env),
      storageMode,
      emergencyPause: state.emergencyPause,
      pauseReason: state.pauseReason,
      pauseUpdatedAt: state.pauseUpdatedAt,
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
        total: integrations.length,
        connected: integrations.filter((item) => item.state === 'connected').length,
        configured: integrations.filter((item) => item.state === 'configured').length,
        disconnected: integrations.filter((item) => item.state === 'disconnected').length,
        blocked: integrations.filter((item) => item.state === 'blocked').length,
      },
      agents: AGENT_PROFILES.map((agent) => ({
        ...agent,
        state: state.emergencyPause ? 'paused' : agent.state,
      })),
      policies: [...AUTONOMY_POLICIES],
      recentAudit: state.auditEvents.slice(0, 12),
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 200);
  });

  // Ações exigem JSON (bloqueia formulários de outros sites).
  app.use('/api/*', async (c, next) => {
    if (c.req.method !== 'POST') return next();
    const fail = (status: 415, code: string, message: string) =>
      c.json({ error: { code, message }, timestamp: new Date().toISOString() }, status);
    if (!c.req.header('content-type')?.toLowerCase().startsWith('application/json')) {
      return fail(415, 'JSON_REQUIRED', 'Envie o corpo como application/json.');
    }
    return next();
  });

  app.get('/api/catalog', (c) => c.json({ items: CATALOG }, 200));

  app.post('/api/catalog/run', async (c) => {
    const fail = (status: 400 | 404 | 409 | 502, code: string, message: string) =>
      c.json({ error: { code, message }, timestamp: new Date().toISOString() }, status);
    if (state.emergencyPause) return fail(409, 'PAUSED', 'Pausa de emergência ativa.');

    const input = (await c.req.json().catch(() => null)) as {
      id?: unknown;
      params?: Record<string, unknown>;
    } | null;
    const endpoint = CATALOG.find((item) => item.id === input?.id);
    if (!endpoint) return fail(404, 'UNKNOWN_ENDPOINT', 'API não encontrada no catálogo.');
    if (endpoint.method !== 'GET') return fail(400, 'UNSUPPORTED', 'Somente APIs GET podem ser testadas.');

    const built = buildCatalogUrl(endpoint, input?.params ?? {});
    if ('error' in built) return fail(400, 'VALIDATION_ERROR', built.error);
    try {
      return c.json(await runCatalogEndpoint(built.url), 200);
    } catch {
      return fail(502, 'UPSTREAM_ERROR', 'A API externa não respondeu.');
    }
  });

  app.post('/api/system/pause', async (c) => {
    // Com o login configurado, só o dono controla a pausa.
    const env = readEnv(c.env);
    if (isGitHubConfigured(env) && !(await readSession(c, env))) {
      return c.json({ error: { code: 'UNAUTHORIZED', message: 'Entre com GitHub para usar a pausa.' },
        timestamp: new Date().toISOString() }, 401);
    }
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      const errorPayload: ApiErrorResponse = {
        error: {
          code: 'INVALID_JSON',
          message: 'Corpo da requisição JSON inválido.',
        },
        timestamp: new Date().toISOString(),
      };
      return c.json(errorPayload, 400);
    }

    if (
      typeof body !== 'object' ||
      body === null ||
      typeof (body as Partial<EmergencyPauseRequest>).paused !== 'boolean'
    ) {
      const errorPayload: ApiErrorResponse = {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'O campo obrigatório "paused" deve ser booleano.',
        },
        timestamp: new Date().toISOString(),
      };
      return c.json(errorPayload, 400);
    }

    const input = body as EmergencyPauseRequest;
    const rawReason = typeof input.reason === 'string' ? input.reason.trim().slice(0, 240) : '';
    const updatedAt = new Date().toISOString();

    state.emergencyPause = input.paused;
    state.pauseReason = input.paused
      ? rawReason || 'Pausa de emergência acionada pelo proprietário.'
      : null;
    state.pauseUpdatedAt = updatedAt;

    const auditEvent = recordAuditEvent(state, {
      actor: 'owner',
      action: input.paused ? 'system.emergency_pause.enabled' : 'system.emergency_pause.disabled',
      resource: 'orbit-orchestrator',
      outcome: input.paused ? 'blocked' : 'ok',
      detail: input.paused
        ? `Execuções pausadas: ${state.pauseReason}`
        : 'Pausa de emergência desativada pelo proprietário.',
    });

    logEvent('info', auditEvent.action, {
      paused: state.emergencyPause,
      reason: state.pauseReason,
    });

    const response: EmergencyPauseResponse = {
      emergencyPause: state.emergencyPause,
      pauseReason: state.pauseReason,
      pauseUpdatedAt: updatedAt,
      storageMode: state.storageMode,
      auditEvent,
    };
    return c.json(response, 200);
  });

  app.notFound((c) => {
    const payload: ApiErrorResponse = {
      error: {
        code: 'NOT_FOUND',
        message: `Rota não encontrada: ${c.req.method} ${c.req.path}`,
      },
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 404);
  });

  app.onError((err, c) => {
    logEvent('error', 'api.unhandled_error', {
      path: c.req.path,
      method: c.req.method,
      errorName: err.name,
    });
    const payload: ApiErrorResponse = {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ocorreu um erro interno ao processar a solicitação.',
      },
      timestamp: new Date().toISOString(),
    };
    return c.json(payload, 500);
  });

  return app;
}
