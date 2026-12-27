# ORBIT

> Plataforma independente de inteligência e execução de engenharia de software para administrar, testar, corrigir e monitorar projetos GitHub continuamente.

**Status atual:** Fase 0 (Auditoria e plano) e Fase 1 (Fundação funcional) implementadas na branch `feat/orbit-foundation`. Nenhum deploy em produção foi realizado nesta etapa.

## Estrutura do Repositório

```text
Orbit/
├── apps/
│   ├── api/                 # Backend Cloudflare Workers (Hono + TypeScript + Node dev server)
│   │   ├── migrations/      # Migração SQL versionada (0001_initial_schema.sql — 19 entidades D1)
│   │   ├── src/             # App factory, rotas REST, logger com redação, Worker e dev server
│   │   ├── test/            # Testes HTTP com Vitest
│   │   └── wrangler.toml    # Template seguro para Cloudflare Workers (sem segredos)
│   └── web/                 # Frontend React 19 + TypeScript + Vite (Vanilla CSS, responsivo)
│       ├── src/             # Shell responsivo (desktop + Android mobile), 11 páginas e hooks
│       └── test/            # Testes de componentes com Vitest + Testing Library
├── packages/
│   └── shared/              # Contratos TypeScript, catálogo de agentes, navegação e políticas
├── docs/
│   ├── ARCHITECTURE.md      # Diagnóstico, ADRs, estratégia Cloudflare e riscos
│   ├── ROADMAP.md           # Fases 0 a 8 e critérios de conclusão
│   └── SECURITY.md          # Regras de segredos, cabeçalhos, autonomia e prompt injection
├── .env.example             # Variáveis documentadas com placeholders vazios
└── package.json             # npm workspaces e scripts unificados
```

## Requisitos

- Node.js `>= 22.0.0`
- npm `>= 10`

## Como Executar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **(Opcional) Crie um arquivo `.env` local a partir do exemplo:**
   ```bash
   cp .env.example .env
   ```
   > Não é necessário preencher nenhuma credencial externa para rodar a Fase 1. Integrações sem credencial exibem explicitamente `não conectado`.

3. **Compile os contratos compartilhados e inicie API + Frontend juntos:**
   ```bash
   npm --workspace @orbit/shared run build
   npm run dev
   ```
   - **Frontend (Vite):** `http://127.0.0.1:5173`
   - **API local (Hono/Node):** `http://127.0.0.1:8787`
   - **Health Check:** `http://127.0.0.1:8787/api/health`

## Scripts de Qualidade

```bash
npm run build       # Compila @orbit/shared, @orbit/api e gera bundle de @orbit/web
npm run typecheck   # Verifica tipos TypeScript em todos os workspaces
npm run lint        # Executa ESLint 9 em todo o repositório
npm run test        # Executa suites de teste Vitest da API e do frontend
```

## Endpoints da API (Fase 1)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/health` | Status da API, versão, fase, ambiente, `storageMode` e estado da pausa |
| `GET` | `/api/health/ready` | Readiness check detalhando API, banco D1 e pausa de emergência |
| `GET` | `/api/system/status` | Indicadores reais, catálogo de 7 agentes, políticas de autonomia e auditoria recente |
| `POST` | `/api/system/pause` | Ativa ou desativa a pausa global de emergência (`{ "paused": boolean, "reason"?: string }`) |
| `GET` | `/api/integrations` | Diagnóstico booleano de variáveis de ambiente (nunca expõe valores secretos) |
| `GET` | `/api/projects` | Inventário de repositórios (retorna lista vazia honesta até conectar GitHub na Fase 2) |
| `GET` | `/api/audit` | Eventos reais registrados na sessão atual (pronto para D1 em fases futuras) |

## Limitações Atuais (Transparência)

- Persistência local em **memória** (`storageMode: "memory-dev"`). O esquema completo de 19 tabelas para Cloudflare D1 está pronto em [`apps/api/migrations/0001_initial_schema.sql`](apps/api/migrations/0001_initial_schema.sql), mas nenhum banco D1 remoto foi provisionado ainda.
- **Variáveis:** nenhuma para rodar localmente; publicado, só `ORBIT_PASSWORD` para liberar ações.
- **API Registry:** catálogo ObitoTech + OmegaTech (cópia do LOID_AI, sem conteúdo adulto ou de stalker).
- **GitHub**, **Gemini / Google AI Studio**, **Cloudflare** e **ExecutionBroker** estão documentados e aparecem honestamente como `não conectado`.

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Segurança](docs/SECURITY.md)