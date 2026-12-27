import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ProjectsResponse } from '@orbit/shared';
import { createOrbitApp } from '../src/app.js';
import { openSession, sealSession } from '../src/lib/session.js';

const env = { GITHUB_CLIENT_ID: 'client', GITHUB_CLIENT_SECRET: 'segredo-de-teste' };
const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

function mockGitHub(login: string) {
  vi.stubGlobal('fetch', vi.fn(async (input: string | URL) => {
    const url = String(input);
    if (url.includes('access_token')) return json({ access_token: 'tok', expires_in: 3600 });
    if (url.endsWith('/user')) return json({ login });
    if (url.endsWith('/user/installations')) return json({ installations: [{ id: 1 }] });
    return json({ repositories: [{ id: 7, name: 'Orbit', full_name: 'Iaguinhobom/Orbit',
      default_branch: 'main', private: false, archived: false, language: 'TypeScript',
      html_url: 'https://github.com/Iaguinhobom/Orbit' }] });
  }));
}

async function signIn(app: ReturnType<typeof createOrbitApp>) {
  const start = await app.request('/api/auth/login');
  const state = new URL(start.headers.get('location')!).searchParams.get('state')!;
  return app.request(`/api/auth/callback?code=x&state=${state}`, {
    headers: { Cookie: `orbit_state=${state}` },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('login com GitHub', () => {
  it('não abre sessão adulterada, vencida ou de outra chave', async () => {
    const valid = await sealSession({ login: 'a', token: 't', expiresAt: Date.now() + 1000 }, 'k');
    expect((await openSession(valid, 'k'))?.login).toBe('a');
    expect(await openSession(valid, 'outra')).toBeNull();
    expect(await openSession(`x${valid}`, 'k')).toBeNull();
    const old = await sealSession({ login: 'a', token: 't', expiresAt: 1 }, 'k');
    expect(await openSession(old, 'k')).toBeNull();
  });

  it('recusa state diferente', async () => {
    const app = createOrbitApp({ fallbackEnv: env });
    const res = await app.request('/api/auth/callback?code=x&state=a', {
      headers: { Cookie: 'orbit_state=b' },
    });
    expect(res.status).toBe(400);
  });

  it('recusa quem não é o dono', async () => {
    mockGitHub('estranho');
    const res = await signIn(createOrbitApp({ fallbackEnv: env }));
    expect(res.status).toBe(403);
    expect(res.headers.get('set-cookie')).not.toContain('orbit_session=');
  });

  it('dono entra, lista projetos e controla a pausa', async () => {
    mockGitHub('Iaguinhobom');
    const app = createOrbitApp({ fallbackEnv: env });
    const res = await signIn(app);
    expect(res.status).toBe(302);
    const session = /orbit_session=[^;]+/.exec(res.headers.get('set-cookie')!)![0];

    const projects = (await (await app.request('/api/projects', {
      headers: { Cookie: session },
    })).json()) as ProjectsResponse;
    expect(projects.githubConnected).toBe(true);
    expect(projects.items[0]?.fullName).toBe('Iaguinhobom/Orbit');

    const post = { method: 'POST', body: '{"paused":true}' };
    const headers = { 'Content-Type': 'application/json' };
    expect((await app.request('/api/system/pause', { ...post, headers })).status).toBe(401);
    expect((await app.request('/api/system/pause', {
      ...post, headers: { ...headers, Cookie: session },
    })).status).toBe(200);
  });

  it('visitante sem sessão não vê projetos', async () => {
    const app = createOrbitApp({ fallbackEnv: env });
    const body = (await (await app.request('/api/projects')).json()) as ProjectsResponse;
    expect(body.items).toEqual([]);
    expect(body.githubConnected).toBe(false);
  });
});
