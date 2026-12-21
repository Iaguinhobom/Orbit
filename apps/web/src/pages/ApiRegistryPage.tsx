import { ExternalLink, Webhook } from 'lucide-react';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { Panel } from '../components/Panel';

export function ApiRegistryPage() {
  return (
    <>
      <header className="orbit-page-header">
        <div>
          <h1>API Registry</h1>
          <p>
            Inventário persistente de endpoints externos com método, schema, autenticação, limites,
            timeout, retry, estado de validação e fonte documental.
          </p>
        </div>
        <div className="orbit-page-actions">
          <Badge tone="error">ObitoTech: documentação bloqueada</Badge>
        </div>
      </header>

      <Panel
        title="Catálogo ObitoTech"
        subtitle="Fonte informada: https://obitotechapis.devs.surf/ · Fase 6"
        action={
          <a
            href="https://obitotechapis.devs.surf/"
            target="_blank"
            rel="noopener noreferrer"
            className="orbit-ext-link"
          >
            Abrir fonte
            <ExternalLink size={12} />
          </a>
        }
      >
        <EmptyState
          icon={<Webhook size={18} />}
          title="Nenhum endpoint inventado ou importado"
          description="Na verificação de 2026-12-21, a leitura automatizada de https://obitotechapis.devs.surf/ não esteve acessível neste ambiente. Conforme a especificação, nenhum endpoint foi inventado. Na Fase 6, importaremos o catálogo completo após acesso direto ou exportação OpenAPI/PDF."
        />
      </Panel>
    </>
  );
}
