import type { Context, Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { ProjectSummary } from '@orbit/shared';
import type { OrbitBindings } from '../config/env.js';
import { openSession, sealSession, type Session } from './session.js';

const DEFAULT_OWNER = 'Iaguinhobom';
const SESSION_COOKIE = 'orbit_session';
const STATE_COOKIE = 'orbit_state';
const MAX_SESSION_SECONDS = 8 * 60 * 60;

export const isGitHubConfigured = (env: OrbitBindings) =>
  Boolean(env.GITHUB_CLIENT_ID?.trim() && env.GITHUB_CLIENT_SECRET?.trim());

export async function readSession(c: Context, env: OrbitBindings): Promise<Session | null> {
  const value = getCookie(c, SESSION_COOKIE);
  if (!value || !isGitHubConfigured(env)) return null;
  return openSession(value, env.GITHUB_CLIENT_SECRET!);
}

async function githubGet<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'orbit-api',
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
  return (await response.json()) as T;
}

interface Repo {
  id: number;
  name: string;
  full_name: string;
  default_branch: string;
  visibility?: 'private' | 'public' | 'internal';
  private: boolean;
  archived: boolean;
  language: string | null;
  html_url: string;
}

// Lista só os repositórios que o dono liberou na instalação do GitHub App.
export async function listProjects(token: string): Promise<ProjectSummary[]> {
  const { installations } = await githubGet<{ installations: { id: number }[] }>(
    '/user/installations',
    token,
  );
  const repos: Repo[] = [];
  for (const installation of installations) {
    for (let page = 1; page <= 5; page += 1) {
      const { repositories } = await githubGet<{ repositories: Repo[] }>(
        `/user/installations/${installation.id}/repositories?per_page=100&page=${page}`,
        token,
      );
      repos.push(...repositories);
      if (repositories.length < 100) break;
    }
  }
  const syncedAt = new Date().toISOString();
  return repos.map((repo) => ({
    id: String(repo.id),
    name: repo.name,
    fullName: repo.full_name,
    defaultBranch: repo.default_branch,
    visibility: repo.visibility ?? (repo.private ? 'private' : 'public'),
    archived: repo.archived,
    health: 'unknown',
    detectedStack: repo.language ? [repo.language] : [],
    lastSyncedAt: syncedAt,
    url: repo.html_url,
  }));
}

export function registerAuthRoutes(
  app: Hono<{ Bindings: OrbitBindings }>,
  readEnv: (bindings?: OrbitBindings) => OrbitBindings,
) {
  const cookie = { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } as const;

  app.get('/api/auth/me', async (c) => {
    const env = readEnv(c.env);
    const session = await readSession(c, env);
    return c.json({ configured: isGitHubConfigured(env), login: session?.login ?? null }, 200);
  });

  app.get('/api/auth/login', (c) => {
    const env = readEnv(c.env);
    if (!isGitHubConfigured(env)) return c.redirect('/integrations');
    const state = crypto.randomUUID();
    setCookie(c, STATE_COOKIE, state, { ...cookie, maxAge: 600 });
    const url = new URL('https://github.com/login/oauth/authorize');
    url.searchParams.set('client_id', env.GITHUB_CLIENT_ID!);
    url.searchParams.set('redirect_uri', new URL('/api/auth/callback', c.req.url).href);
    url.searchParams.set('state', state);
    return c.redirect(url.href);
  });

  app.get('/api/auth/callback', async (c) => {
    const env = readEnv(c.env);
    const code = c.req.query('code');
    const state = c.req.query('state');
    const expected = getCookie(c, STATE_COOKIE);
    deleteCookie(c, STATE_COOKIE, cookie);
    if (!isGitHubConfigured(env) || !code || !state || state !== expected) {
      return c.text('Login inválido ou expirado. Volte ao ORBIT e tente de novo.', 400);
    }

    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const data = (await response.json()) as { access_token?: string; expires_in?: number };
    if (!data.access_token) return c.text('O GitHub recusou o login.', 401);

    const { login } = await githubGet<{ login: string }>('/user', data.access_token);
    const owner = env.ORBIT_OWNER?.trim() || DEFAULT_OWNER;
    if (login.toLowerCase() !== owner.toLowerCase()) {
      return c.text('Esta conta não tem acesso a este ORBIT.', 403);
    }

    const maxAge = Math.min(data.expires_in ?? MAX_SESSION_SECONDS, MAX_SESSION_SECONDS);
    const sealed = await sealSession(
      { login, token: data.access_token, expiresAt: Date.now() + maxAge * 1000 },
      env.GITHUB_CLIENT_SECRET!,
    );
    setCookie(c, SESSION_COOKIE, sealed, { ...cookie, maxAge });
    return c.redirect('/projects');
  });

  app.post('/api/auth/logout', (c) => {
    deleteCookie(c, SESSION_COOKIE, cookie);
    return c.json({ ok: true }, 200);
  });
}
