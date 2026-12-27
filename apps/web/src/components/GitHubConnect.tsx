import { useEffect, useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { fetchJson } from '../hooks/useOrbitData';

export function GitHubConnect() {
  const [auth, setAuth] = useState<{ configured: boolean; login: string | null } | null>(null);

  useEffect(() => {
    fetchJson<{ configured: boolean; login: string | null }>('/api/auth/me')
      .then(setAuth)
      .catch(() => setAuth(null));
  }, []);

  if (!auth) return null;
  if (!auth.configured) {
    return <span className="orbit-code-chip">Falta cadastrar o GitHub App no Cloudflare</span>;
  }
  if (!auth.login) {
    return (
      <a className="orbit-btn orbit-btn-primary" href="/api/auth/login">
        <LogIn size={15} /> Entrar com GitHub
      </a>
    );
  }
  return (
    <button
      type="button"
      className="orbit-btn"
      onClick={() =>
        void fetchJson('/api/auth/logout', { method: 'POST', body: '{}' }).then(() =>
          window.location.reload(),
        )
      }
    >
      <LogOut size={15} /> Sair ({auth.login})
    </button>
  );
}
