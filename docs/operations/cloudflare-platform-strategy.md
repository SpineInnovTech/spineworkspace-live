# Cloudflare-first platform strategy (SpineWorkspace)

**Trace:** SPINE-OPS  
**Decision:** Production **frontend = Cloudflare Pages**; **compute = Workers + Durable Objects** (and adjacent CF primitives). **Netlify** remains optional for **legacy marketing / dev-stage** only. **Vercel** is not a deploy target for this monorepo.

CircleCI publish surfaces: `deploy_component` **`pages`** | **`gateway`** | **`services`** → `scripts/circleci/publish-surface.sh` → Wrangler Pages / Workers.

---

## Canonical deploy map

| Surface | Cloudflare product | Repo path / script |
|---------|-------------------|-------------------|
| App UI (`@spineworkspace/web`) | **Pages** (`spineworkspace`) | `apps/web` static export → `wrangler pages deploy` |
| Marketing (optional) | **Pages** (`spineworkspace-marketing`) | `apps/marketing` |
| API edge / BFF routing | **Workers** — **Gateway** | `services/gateway` |
| Domain services mesh | **Workers** (40+ services) | `services/*`, `release:deploy` |
| Local / dogfood profile | **Workers** dev + `pnpm dev` | `wrangler.dev.toml`, customer-zero |

---

## Already on Cloudflare (maximize, don’t duplicate elsewhere)

| Product | Role in SpineWorkspace | Examples in repo |
|---------|------------------------|------------------|
| **Workers** | Serverless HTTP, cron, MCP edges | `services/gateway`, `pipeline`, `capability`, … |
| **Durable Objects** | TenantBrain, twin/agent coordination, session-ish state | `iw-agent-runtime`, `intelligence`, `knowledge`, `workflow`, … |
| **D1** | Edge cache / spine-adjacent SQL | Gateway, multiple services |
| **Hyperdrive** | Pooled Postgres (Neon spine) at the edge | `services/gateway/wrangler.toml` |
| **KV** | Fast config, affinity, feature flags | `services/pipeline`, others |
| **Queues** | Async pipeline, signals, ingestion | `pipeline`, `signals` |
| **Vectorize** | Retrieval / context | `services/context-fetch` |
| **R2** | Durable blobs (where wired) | service-specific wrangler |
| **Observability** | Logs + traces on Workers | `[observability]` blocks in wrangler |
| **Secrets Store** | Worker secret bindings | Gateway secrets_store_secrets |

**Frontend rule:** Next/static app ships via **Pages only** for dev/test/prod lanes (`branch=main` prod, else env branch). Do not add new Vercel/Netlify **app** projects for SpineWorkspace.

---

## Expand Cloudflare usage (priority order)

Aligned with your platform menu — **prefer CF-native over external SaaS** when a spine service already exists or a Worker binding fits.

### Compute & orchestration

1. **Workflows** — Long-running govern → Hermes → capability chains; complement `services/workflow` Worker with CF Workflows where steps need durable timers/retries (release validation, promotion queues).
2. **Queues** — Already central; extend for agent result ingestion, memory promotion fan-out, deploy markers (keep idempotent consumers).
3. **Durable Objects** — Single-writer tenant brain + participation; avoid duplicating state in Neon for hot coordination paths.
4. **Workers for Platforms** — Future: per-tenant script isolation if marketplace plugins need sandboxed Workers (evaluate after `MARKETPLACE_INSTALLATION` binding is live everywhere).

### AI & agents

5. **AI Gateway** — Unified observability + routing for model calls from Gateway / `iw-agent-runtime` (replace ad-hoc provider HTTP where possible).
6. **Workers AI + Vectorize** — Edge inference + RAG for bounded context fetch; keep Neon as system of record via Hyperdrive.
7. **Agents (CF)** — Evaluate for **external tool loops** only; Spine **governed agents** stay on TenantBrain DO + Pipeline Work (see `AGENT_LIVE_TRACE_PROOF.md`).

### Data & storage

8. **D1 + Hyperdrive** — D1 for edge read models; Hyperdrive for authoritative spine writes/reads — document per-entity ownership.
9. **R2** — Evidence bundles, export artifacts, large ingestion payloads (Git-native **Artifacts** optional for CI; R2 for runtime).
10. **Basin / K2** — Event streams for audit and deploy signals if Queues + telemetry are insufficient at scale.

### Security & delivery (edge defaults)

11. **Access + Gateway (Zero Trust)** — Admin / internal ops routes (already aligned with One Access story).
12. **WAF + Rate limiting + Turnstile** — Public Pages and Gateway routes.
13. **CDN** — Pages + Worker routes; no second CDN in front of CF for prod.

### Specialized (when needed)

14. **Browser Rendering / Sandboxes** — Controlled browser automation for verification (prefer over third-party browser farms for CI smoke).
15. **Containers** — Only for workloads that cannot run on Workers (explicit exception list; default deny).

---

## CI / GitHub checks (what to trust)

See [`github-pr-checks-interpretation.md`](./github-pr-checks-interpretation.md).

- **Merge truth:** CircleCI gate + Cloudflare publish from `pages` / `gateway` / `services`.
- **Ignore for app prod:** Netlify integratewise* failures, Vercel hobby/blocked statuses.
- **Register in CircleCI Deploys:** components `gateway`, `pages`, `services`; environments `dev`, `test`, `prod`.

---

## Near-term engineering checklist

- [ ] Register **`gateway`** and **`pages`** deploy components in CircleCI (dry-run release on `main`).
- [ ] Disconnect or archive unused **Vercel** Git integrations for `spineworkspace-live` (noise reduction).
- [ ] Keep **Netlify** only for marketing if needed; document project names in Infisical/CircleCI vars.
- [ ] Ensure Pages env vars (`NEXT_PUBLIC_*`) flow from Infisical → CircleCI → `publish-surface.sh`.
- [ ] Pilot **AI Gateway** in Gateway model path (one provider, one route).
- [ ] Document DO + Queue ownership per bounded context (avoid double-writes).

---

## Profiles

| Profile | Frontend | Gateway / Workers |
|---------|----------|-------------------|
| **dev** | Local `pnpm dev` or Pages preview branch | `deploy:*:dev` / wrangler dev |
| **test** | Pages branch `test` | customer-zero / test env |
| **prod** | Pages branch `main` | external / prod env + smoke + rollback |

Local development is not a fourth remote deploy environment (see `deploy-platform.sh`).
