import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Play, Search } from 'lucide-react';
import type { CatalogEndpoint, CatalogResponse, CatalogRunResponse } from '@orbit/shared';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';
import { fetchJson } from '../hooks/useOrbitData';

const PAGE_SIZE = 30;
// Evita baixar o catálogo de novo a cada visita à página.
let catalogCache: CatalogEndpoint[] = [];

export function ApiRegistryPage() {
  const [items, setItems] = useState<CatalogEndpoint[]>(catalogCache);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<CatalogEndpoint | null>(null);

  useEffect(() => {
    if (catalogCache.length) return;
    fetchJson<CatalogResponse>('/api/catalog')
      .then((data) => { catalogCache = data.items; setItems(data.items); })
      .catch((err: Error) => setError(err.message));
  }, []);

  const categories = useMemo(() => [...new Set(items.map((item) => item.category))].sort(), [items]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        (!source || item.source === source) &&
        (!category || item.category === category) &&
        `${item.name} ${item.description} ${item.path}`.toLowerCase().includes(term),
    );
  }, [items, query, source, category]);

  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>API Registry</h1>
          <p>Encontre uma API, preencha os campos e veja a resposta.</p>
        </div>
        <div className="orbit-page-actions">
          <Badge tone="neutral">{filtered.length} APIs</Badge>
        </div>
      </header>

      <div className="orbit-filters">
        <label className="orbit-search">
          <Search size={15} />
          <input
            aria-label="Buscar API"
            placeholder="Buscar: tiktok, filme, tradução..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE); }}
          />
        </label>
        <select aria-label="Fonte" value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">Todas as fontes</option>
          <option value="obitotech">ObitoTech</option>
          <option value="omegatech">OmegaTech</option>
        </select>
        <select aria-label="Categoria" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>

      {error && <div className="orbit-error-box" role="alert">{error}</div>}
      {selected && <Runner key={selected.id} endpoint={selected} onClose={() => setSelected(null)} />}
      {!error && items.length === 0 && (
        <div className="orbit-card-grid" aria-label="Carregando APIs">
          {[1, 2, 3, 4].map((n) => <div key={n} className="orbit-skeleton" />)}
        </div>
      )}
      {items.length > 0 && filtered.length === 0 && (
        <EmptyState icon={<Search size={18} />} title="Nada encontrado" description="Tente outro termo." />
      )}

      <div className="orbit-card-grid">
        {filtered.slice(0, limit).map((item) => (
          <button
            type="button"
            key={item.id}
            className="orbit-api-card"
            onClick={() => { setSelected(item); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            <span className="orbit-api-card-meta">{item.source} · {item.category}</span>
            <strong>{item.name}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>

      {filtered.length > limit && (
        <button type="button" className="orbit-btn" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Mostrar mais
        </button>
      )}
    </>
  );
}

function Runner({ endpoint, onClose }: { endpoint: CatalogEndpoint; onClose: () => void }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CatalogRunResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pathNames = [...endpoint.path.matchAll(/:(\w+)/g)].map((match) => match[1]!);
  const fields = [
    ...pathNames
      .filter((name) => !endpoint.params.some((param) => param.name === name))
      .map((name) => ({ name, required: true, hint: '', options: undefined })),
    ...endpoint.params,
  ];

  const run = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(
        await fetchJson<CatalogRunResponse>('/api/catalog/run', {
          method: 'POST',
          body: JSON.stringify({ id: endpoint.id, params: values }),
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na chamada.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title={endpoint.name}
      subtitle={`${endpoint.method} ${endpoint.path}`}
      action={<button type="button" className="orbit-btn" onClick={onClose}>Fechar</button>}
    >
      <form className="orbit-runner" onSubmit={(e) => void run(e)}>
        {fields.map((field) => (
          <label key={field.name}>
            <span>{field.name}{field.required ? ' *' : ''}</span>
            {field.options ? (
              <select value={values[field.name] ?? ''} onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}>
                <option value="">Escolha</option>
                {field.options.map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <input
                placeholder={field.hint}
                value={values[field.name] ?? ''}
                onChange={(e) => setValues({ ...values, [field.name]: e.target.value })}
              />
            )}
          </label>
        ))}
        {endpoint.method === 'GET' ? (
          <button type="submit" className="orbit-btn orbit-btn-primary" disabled={busy}>
            <Play size={14} /> {busy ? 'Executando...' : 'Executar'}
          </button>
        ) : (
          <p>Esta API usa {endpoint.method} e ainda não pode ser testada aqui.</p>
        )}
      </form>

      {error && <div className="orbit-error-box" role="alert">{error}</div>}
      {result && (
        <>
          <p>
            HTTP {result.status}{' '}
            <a className="orbit-ext-link" href={result.url} target="_blank" rel="noopener noreferrer">
              Abrir resposta <ExternalLink size={12} />
            </a>
          </p>
          <pre className="orbit-output">
            {result.body ?? `Arquivo (${result.contentType}). Use "Abrir resposta".`}
            {result.truncated ? '\n[resposta cortada]' : ''}
          </pre>
        </>
      )}
    </Panel>
  );
}
