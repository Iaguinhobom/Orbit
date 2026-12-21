# ORBIT — Roadmap de Implementação

> Última atualização: 2026-12-21  
> Regra de progresso: uma fase só é marcada como concluída quando compila, passa no typecheck, lint, testes, build e validação visual em desktop e mobile.

## Visão Geral das Fases

| Fase | Nome | Status | Dependências externas |
|---|---|---|---|
| Fase 0 | Auditoria e plano | **Concluída** (nesta sessão) | Nenhuma |
| Fase 1 | Fundação funcional | **Concluída** (nesta sessão, validação local) | Nenhuma |
| Fase 2 | Identidade e GitHub | Planejada | GitHub App / OAuth + D1 |
| Fase 3 | Scanner e memória | Planejada | GitHub leitura + D1 + R2 |
| Fase 4 | Orquestrador e agentes | Planejada | `GEMINI_API_KEY` (Google AI Studio) + Queues/Workflows |
| Fase 5 | Execução e correção | Planejada | `ExecutionBroker` (GitHub Actions / runner isolado) |
| Fase 6 | ObitoTech e API Registry | Planejada | Acesso à documentação/exportação ObitoTech + chaves |
| Fase 7 | Watchdog contínuo | Planejada | Webhooks GitHub + URLs de monitoramento + alertas |
| Fase 8 | Endurecimento e lançamento | Planejada | Conta Cloudflare + domínio + revisão final |

---

## Fase 0 — Auditoria e plano (Concluída)
- [x] Auditar estado Git, branch padrão (`main`), histórico e arquivos existentes (`README.md`).
- [x] Criar branch de trabalho `feat/orbit-foundation`.
- [x] Verificar referências oficiais atuais (Hono/Cloudflare Workers, Gemini API 2026).
- [x] Registrar bloqueio de acesso automático à documentação `https://obitotechapis.devs.surf/`.
- [x] Criar `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` e `docs/SECURITY.md`.

## Fase 1 — Fundação funcional (Concluída)
- [x] Estruturar monorepo (`packages/shared`, `apps/api`, `apps/web`).
- [x] Criar migração SQL versionada (`apps/api/migrations/0001_initial_schema.sql`) com as 19 entidades do modelo de dados.
- [x] Criar API REST base em Hono com:
  - `GET /api/health` e `GET /api/health/ready`
  - `GET /api/system/status` (inclui catálogo real de agentes, políticas de autonomia e estado do kill switch)
  - `POST /api/system/pause` (pausa global de emergência funcional em runtime)
  - `GET /api/integrations` (verifica presença de variáveis sem vazar segredos)
  - `GET /api/projects` (estado honesto vazio até integração GitHub)
  - `GET /api/audit` (eventos reais da sessão atual / pronto para D1)
- [x] Criar interface responsiva (desktop + Android mobile) em pt-BR com visual escuro preto/grafite, destaque vermelho e Liquid Glass discreto cobrindo as 11 seções de navegação.
- [x] Configurar `.env.example`, `.gitignore`, ESLint, TypeScript estrito, Vitest e build.
- [x] Documentar instalação e execução local no `README.md`.
- [x] Validar testes, build e inspeção visual no navegador.

## Fase 2 — Identidade e GitHub (Próxima etapa recomendada)
- [ ] Configurar Cloudflare D1 local via `wrangler d1 migrations apply --local`.
- [ ] Implementar autenticação do proprietário com sessões seguras (`HttpOnly`, `SameSite=Lax`, expiração).
- [ ] Criar fluxo oficial GitHub App ou OAuth com escopo mínimo de leitura primeiro.
- [ ] Sincronizar repositórios autorizados (próprios, colaborador e organizações), detectar arquivados e evitar duplicatas.
- [ ] Persistir inventário real no D1 e conectar a página **Projects** com filtros, busca e detalhe.
- [ ] Manter proteção: nunca fazer push direto na branch padrão.

## Fase 3 — Scanner e memória
- [ ] Detecção automática de stack a partir de arquivos reais (`package.json`, lockfiles, `vite.config.*`, `wrangler.toml`, `pyproject.toml`, Dockerfiles, workflows).
- [ ] Indexação seletiva e geração de diagnósticos com evidência e severidade.
- [ ] Armazenamento de relatórios em D1/R2.
- [ ] Memória por projeto (`project_memory`) com fonte, data e revisão.

## Fase 4 — Orquestrador e agentes
- [ ] Implementar `ModelProviderRegistry` com adaptador Gemini / Google AI Studio (modelo configurável via `GEMINI_MODEL`).
- [ ] Evoluir **Command Center** para transformar pedidos em planos estruturados e tarefas (`tasks`, `task_steps`, `agent_runs`).
- [ ] Implementar fila de tarefas com retomada, cancelamento e respeito real à pausa de emergência.
- [ ] Rastrear tokens, latência e custo estimado quando informado pelo provedor.

## Fase 5 — Execução e correção
- [ ] Implementar `ExecutionBroker` com isolamento (GitHub Actions / runner efêmero).
- [ ] Locks por repositório/conjunto de arquivos para evitar edições concorrentes.
- [ ] Fluxo completo: reproduzir → branch isolada → correção → teste de regressão → revisão → Pull Request.
- [ ] Nunca fazer merge automático sem política explícita e validações aprovadas.

## Fase 6 — ObitoTech e API Registry
- [ ] Obter acesso completo ou exportação/OpenAPI oficial de `https://obitotechapis.devs.surf/`.
- [ ] Gerar `docs/integrations/obitotech-catalog.md` e especificação JSON estruturada com data e fonte por endpoint.
- [ ] Classificar cada endpoint: documentado, testado, exige chave, não aplicável/bloqueado.
- [ ] Criar adaptadores com validação de schema, timeout, retry com backoff, rate limiting e circuit breaker.

## Fase 7 — Watchdog contínuo
- [ ] Endpoints de webhook GitHub com validação HMAC SHA-256, idempotência e deduplicação.
- [ ] Verificações agendadas (Cron Triggers / Workflows) por projeto.
- [ ] Monitoramento HTTP de URLs publicadas com registro de status, latência e alertas.
- [ ] Correlação de falhas de CI/deploy com commits recentes.

## Fase 8 — Endurecimento e lançamento
- [ ] Testes de segurança (authz, SSRF, prompt injection, headers, webhook spoofing).
- [ ] Testes de carga proporcionais aos limites do plano Cloudflare.
- [ ] Procedimentos documentados de backup e restauração do D1/R2.
- [ ] Deploy em ambiente de homologação antes de produção.
- [ ] Checklist final e aprovação explícita do proprietário.
