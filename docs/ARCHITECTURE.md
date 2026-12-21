# ORBIT — Arquitetura de Referência

> Última atualização: 2026-12-21  
> Branch de trabalho: `feat/orbit-foundation`  
> Fase atual: Fase 0 (Auditoria e Plano) + Fase 1 (Fundação Funcional)

## 1. Diagnóstico Inicial do Repositório

Na inspeção realizada em 2026-12-21 no repositório `https://github.com/Iaguinhobom/Orbit`:

- **Branch padrão:** `main` (commit inicial `f93578d Initial commit`)
- **Árvore de trabalho:** limpa, sem alterações locais não commitadas
- **Arquivos existentes:** apenas `README.md` (`# Orbit`, 7 bytes)
- **Ausências identificadas:** sem `package.json`, código frontend/backend, migrações, CI/CD, testes, lint, typecheck ou documentação técnica
- **Branch de desenvolvimento criada:** `feat/orbit-foundation` (nenhuma alteração feita diretamente na `main`)

## 2. Princípios Arquiteturais

1. **Independência operacional:** o ORBIT é uma plataforma autônoma. Uma falha em um repositório monitorado ou provedor externo não pode derrubar a API ou o painel do ORBIT.
2. **Modularidade sem microserviços prematuros:** um único monorepo simples com npm workspaces (`packages/shared`, `apps/api`, `apps/web`).
3. **Execução isolada:** código arbitrário de projetos monitorados **nunca** executa dentro do Cloudflare Worker principal. A execução futura passa por um `ExecutionBroker` (GitHub Actions / runners efêmeros / sandboxes).
4. **Provedores intercambiáveis:** modelos de IA e APIs externas usam adaptadores atrás de `ModelProviderRegistry` e `ApiRegistry`, sem acoplar a lógica de negócio a um único fornecedor.
5. **Verificabilidade e honestidade operacional:** o sistema nunca inventa métricas, repositórios, logs ou conexões. Integrações sem credenciais exibem explicitamente `não conectado`.
6. **Compatibilidade edge-first:** backend baseado em Web Standards (`Request`/`Response`) com Hono, executável tanto em Cloudflare Workers quanto localmente via adaptador Node (`@hono/node-server`) para desenvolvimento sem exigir login na nuvem.

## 3. Estrutura do Monorepo

```text
Orbit/
├── apps/
│   ├── api/                    # Backend Cloudflare Workers (Hono + TypeScript)
│   │   ├── migrations/         # Migrações SQL versionadas para Cloudflare D1
│   │   ├── src/
│   │   │   ├── config/         # Tipagem de Bindings e resolução segura de ambiente
│   │   │   ├── lib/            # Logger com redação, erros e registro de integrações
│   │   │   ├── routes/         # Rotas REST (/api/health, /api/system, /api/integrations, etc.)
│   │   │   ├── app.ts          # Fábrica da aplicação Hono (reusada em Worker, Node e testes)
│   │   │   ├── dev-server.ts   # Adaptador local Node.js para npm run dev
│   │   │   └── index.ts        # Entrypoint Cloudflare Worker
│   │   ├── test/               # Testes de integração HTTP com Vitest
│   │   └── wrangler.toml       # Template de configuração Workers (sem segredos)
│   └── web/                    # Frontend React + TypeScript + Vite (Vanilla CSS)
│       ├── public/             # Assets estáticos (ícone vetorial do ORBIT)
│       ├── src/
│       │   ├── components/     # Shell responsivo, Liquid Glass Panel, Badges, EmptyState
│       │   ├── hooks/          # Consumo real da API com estados de loading/erro
│       │   ├── pages/          # As 11 seções da navegação oficial
│       │   └── styles/         # Design tokens, estilos globais e layout responsivo
│       └── test/               # Testes de componentes com Vitest + Testing Library
├── packages/
│   └── shared/                 # Contratos TypeScript, catálogo de agentes, navegação e políticas
├── docs/
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   └── SECURITY.md
├── .env.example
└── package.json                # npm workspaces e scripts unificados
```

## 4. Decisões Técnicas (ADRs)

### ADR-001: Frontend em React + TypeScript + Vite com Vanilla CSS
- **Contexto:** a especificação exige React + TypeScript + Vite, visual escuro preto/grafite com destaque vermelho, Liquid Glass moderado e excelente responsividade para Android.
- **Decisão:** usar React 19, Vite, TypeScript estrito e **Vanilla CSS** com design tokens HSL (`tokens.css`).
- **Motivo:** controle total de contraste, desfoque (`backdrop-filter`), tipografia (`Inter` + `JetBrains Mono`), tamanho de bundle reduzido e zero atrito de versão de frameworks utilitários.

### ADR-002: Backend em Hono para Cloudflare Workers
- **Contexto:** o backend precisa priorizar Cloudflare Workers, ser leve, tipado e testável localmente.
- **Decisão:** usar Hono (`>= 4.11.7` para incorporar a correção de `CVE-2026-24473` identificada na documentação pública de 2026) com `fetch` padrão da Web.
- **Alternativas avaliadas:** Express (não nativo em Workers) e roteador manual sem middleware (aumentaria boilerplate para CORS, headers de segurança e validação).
- **Nota de execução local:** incluímos `dev-server.ts` com `@hono/node-server` para permitir `npm run dev` instantâneo em qualquer máquina sem exigir conta Cloudflare configurada.

### ADR-003: Persistência Planejada em Cloudflare D1
- **Contexto:** a especificação lista 19 entidades relacionais com isolamento por usuário desde o início.
- **Decisão:** modelar o esquema relacional completo em `apps/api/migrations/0001_initial_schema.sql` compatível com Cloudflare D1 (SQLite), com IDs estáveis (`TEXT PRIMARY KEY`), timestamps ISO-8601, `user_id` para isolamento e índices de consulta.
- **Estado na Fase 1:** o arquivo SQL de migração está pronto e versionado, mas nenhum banco D1 remoto foi provisionado. Na execução local sem binding `DB`, a API informa honestamente `storageMode: "memory-dev"` e o estado de pausa de emergência / eventos de auditoria recentes residem apenas em memória do processo.
- **Gatilho de reavaliação:** se no futuro consultas analíticas pesadas, concorrência de escrita alta ou tamanho de banco excederem os limites documentados do D1, avaliaremos PostgreSQL gerenciado (ex.: via Hyperdrive) com registro em novo ADR.

### ADR-004: `ExecutionBroker` (Fase 5)
- A execução de código de repositórios gerenciados ficará isolada fora do Worker principal.
- Ordem de avaliação:
  1. **GitHub Actions** para builds, lint e testes vinculados a repositórios.
  2. **Runners efêmeros / sandboxes remotas** para tarefas interativas ou com dependências não confiáveis.
- Todo job terá limites explícitos de timeout, CPU, memória, tamanho de saída e permissões de rede.

### ADR-005: `ModelProviderRegistry` (Fase 4 / Fase 6)
- Adaptadores separados por provedor:
  - **Gemini / Google AI Studio:** na documentação pública verificada em 2026 (`https://aistudio.google.com/docs`), a API recomenda a *Interactions API* e modelos da geração atual (ex.: família Gemini 4 / Gemini 3.x Flash-Lite). O ORBIT **não** fixa IDs de modelo na lógica de domínio: o identificador será sempre configurável via variável de ambiente (`GEMINI_MODEL`) ou configuração criptografada no backend.
  - **ObitoTech API Registry:** pendente de auditoria completa na Fase 6 (ver nota abaixo).
  - **Provedores futuros:** interface padronizada de capacidades, custos, limites e timeouts.

### ADR-006: Estado da Verificação Externa ObitoTech
- URL informada pelo proprietário: `https://obitotechapis.devs.surf/`
- **Resultado da tentativa de acesso em 2026-12-21:** a ferramenta de navegação automatizada não conseguiu carregar o conteúdo público da página (acesso bloqueado ou indisponível externamente). Nenhum endpoint, parâmetro ou rota da ObitoTech foi inventado.
- **Ação prevista (Fase 6):** tentar acesso direto em ambiente com rede liberada ou solicitar exportação/OpenAPI/PDF ao proprietário para gerar `docs/integrations/obitotech-catalog.md` e o catálogo JSON estruturado.

## 5. Estratégia Cloudflare (Incremental)

| Serviço | Papel no ORBIT | Fase de ativação |
|---|---|---|
| Cloudflare Workers | API REST, webhooks e orquestração leve | Fase 1 (local/template) → Fase 8 (homologação) |
| Cloudflare D1 | Persistência relacional (19 entidades) | Fase 2 / Fase 3 |
| Cloudflare R2 | Relatórios, artefatos de auditoria e logs exportáveis | Fase 3 / Fase 5 |
| Cloudflare Queues | Enfileiramento de varreduras e tarefas assíncronas | Fase 4 |
| Cloudflare Workflows | Processos longos, persistentes e recuperáveis | Fase 4 / Fase 5 |
| Durable Objects | Estado coordenado, locks de arquivos e tempo real | Fase 5 / Fase 7 (somente se necessário) |

## 6. Riscos Conhecidos e Mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Prompt injection via README/issues/código de repos | Alto | Tratar conteúdo externo estritamente como dados; nunca executar instruções embutidas; políticas fora do prompt. |
| Execução de código não confiável com segredos | Crítico | Isolamento no `ExecutionBroker`; zero segredos de produção no ambiente de execução do repositório. |
| Exposição acidental de credenciais em logs/UI | Alto | Logger com redação de headers/campos sensíveis; UI exibe apenas presença booleana (`configurado`/`não conectado`). |
| Divergência entre documentação de modelos/APIs e realidade | Médio | IDs de modelo e URLs configuráveis; auditoria documental com data e fonte antes de cada integração. |
| Acessibilidade móvel (Android) em telas densas | Médio | Layout desenhado desde a Fase 1 com drawer, navegação inferior rápida e componentes sem overflow horizontal. |
| Documentação ObitoTech indisponível no ambiente atual | Médio | Bloqueio documentado; integração permanece `não conectado` até auditoria real na Fase 6. |
