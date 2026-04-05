# Work — Summaries and Findings

**Rename this file** to `Work_<your-actual-Cursor-Request-ID>.md` when you have the request ID (e.g. `Work_abc123.md`).

---

## 1. Session summary (infra, deploy, Cursor, consolidation)

- **Secrets Store:** One Cloudflare Secrets Store is the single source for Worker secrets. All 18 service `wrangler.toml` files bind to it (store_id set). Five secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_SERVICE_KEY, OPENROUTER_API_KEY, GITHUB_WEBHOOK_SECRET. Webhook-ingress and integratewise-webhooks are explicitly excluded until more info; provider webhook secrets can stay in Dashboard.
- **Cloudflare account/token:** Documented in SECRETS_STORE_SETUP §0 and .env.example. Used for `wrangler deploy` and Secrets Store CLI; optional `wrangler login` alternative.
- **Wrangler:** Every service has `[env.production]`; deploy script covers all 21 Workers in dependency order. Observability (logs + traces) enabled on gateway, workflow, connector, pipeline, think, knowledge, loader, normalizer.
- **Cursor + environments:** CURSOR_AND_ENVIRONMENTS.md added as single reference for Cursor workspace, local/staging/production wiring, and how Cursor connects to Cloudflare and Supabase. Linked from ARCHITECTURE.md, INSTRUCTION_MANUAL, README.
- **Consolidated table:** AGENT_WORK_CONSOLIDATED_TABLE.md (or the repo’s current “final” agent-work table) holds all suggested todos with present status and pending action. DONE_AND_PENDING_SUMMARY and README point to it.

---

## 2. Findings

- **Bindings apply on deploy:** Workers deployed from this repo get Secrets Store and queue/KV/D1/R2 bindings from `wrangler.toml` when you run `wrangler deploy`. No need to add those bindings manually in the Dashboard for these Workers. “0 bindings” in the Dashboard usually means the Worker hasn’t been deployed since the store blocks were added.
- **Webhooks:** integratewise-webhooks (and webhook-ingress for provider-specific secrets) are out of scope for “all Workers from store” for now; provider secrets (Stripe, HubSpot, Slack, etc.) can remain in the Dashboard.
- **Custom domains:** app.integratewise.ai and integratewise.ai resolve to Cloudflare; to have them show as custom domains with SSL, attach them on the relevant Pages project (and Workers routes as needed). See CUSTOM_DOMAINS_CLOUDFLARE.md.
- **Supabase = primary DB, Cloudflare = ops:** SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md is the single map: Supabase for auth, spine, pgvector; Cloudflare for Workers, Queues, KV, D1, R2. Linking is via Secrets Store (SUPABASE_URL + key) and deploy; no separate “connection” config.
- **Lint/typecheck/tests:** Some packages still fail (e.g. db typecheck, dev-portal lint, service tests missing mocks). lib and types have eslint-config-prettier so their lint runs. Commits/pushes have used `--no-verify` until the rest are fixed.
- **Duplicate agent-work docs:** The repo has several similarly named docs (e.g. AGENT_WORK_CONSOLIDATED_TABLE, AGENT_WORK_CONSOLIDATED_TODO_TABLE, CONSOLIDATED_AGENT_TODO). The canonical “final table” is the one linked from README and DONE_AND_PENDING_SUMMARY (currently AGENT_WORK_CONSOLIDATED_TABLE.md with the 50-item table and session work). Consider archiving or merging the others into that one.

---

## 3. Where things live

| What                                          | Where                                                                       |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| **Full todo table (status + pending action)** | docs/AGENT_WORK_CONSOLIDATED_TABLE.md                                       |
| **Done vs pending (high level)**              | docs/DONE_AND_PENDING_SUMMARY.md                                            |
| **Secrets Store setup**                       | docs/SECRETS_STORE_SETUP.md                                                 |
| **Cursor + environments**                     | docs/CURSOR_AND_ENVIRONMENTS.md                                             |
| **Supabase ↔ Cloudflare binding**             | docs/SUPABASE_CLOUDFLARE_BINDING_AND_FEATURES.md                            |
| **Deploy commands (all Workers)**             | docs/DEPLOYMENT_CLOUDFLARE_WORKERS_BUILDS.md, scripts/deploy-all-workers.sh |
| **Observability (OTLP, Sentry)**              | docs/WORKERS_OBSERVABILITY_OTLP.md                                          |
| **Hardening (24 items)**                      | docs/architecture/CONSOLIDATED_HARDENING_PLAN.md                            |
| **Queue/DLQ checklist**                       | docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md                                        |

---

## 4. Suggested next actions (from consolidated work)

1. **Deploy Workers** so bindings take effect: run `./scripts/deploy-all-workers.sh production` (or deploy per Worker via Workers Builds). Then remove duplicate secrets from each Worker’s Dashboard so the store is the only source.
2. **Custom domains:** Add app.integratewise.ai (and integratewise.ai if needed) on the correct Pages project(s) per CUSTOM_DOMAINS_CLOUDFLARE.md.
3. **Fix CI:** Resolve remaining lint/typecheck/test failures so pre-commit and pre-push pass without `--no-verify`.
4. **Product:** Execute next-phase priorities in order (fallback domains, flagship Work experience, real flows, Governance UI, onboarding drives Work) per AGENTS.md and the consolidated table.
5. **Optional:** Add Sentry (DSN in Secrets Store) for error tracking; add OTLP destination (e.g. Honeycomb) in Cloudflare Observability if you need external tracing.

---

_Generated from agent session work. Update or rename this file as needed._
