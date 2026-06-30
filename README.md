# integratewise-live

**Deployable runtime for IntegrateWise: gateway, services, workers, SDK, APIs, and frontends.**

This repository contains everything that runs in production. Architecture, doctrine, ADRs, capability specifications, and platform contracts live in [`integratewise-ai-workspace`](https://github.com/NirmalPrinceJ/integratewise-ai-workspace) — the canonical source of truth for what this repo implements.

---

## What this repo contains

| Directory | Purpose |
|---|---|
| `apps/web` | Vite + React SPA — auth, onboarding, workspace UI |
| `apps/desktop` | Electron shell — wraps the web app for native desktop |
| `apps/mobile` | Placeholder |
| `services/gateway` | Single public ingress — JWT verify, routing, tenant isolation |
| `services/pipeline` | Normalizer — writes the Adaptive Spine (`${domain}_data` D1 tables) |
| `services/connector` | Loader + MCP connector + sync |
| `services/intelligence` | Think + Act + Govern + agent runtimes |
| `services/knowledge` | KB ingestion + org-memory search |
| `services/projection-engine` | Projection facades + registry |
| `services/capability-resolver` | Feature manifest validation + capability resolution |
| `services/projection-registry` | UI projection definitions |
| `packages/types` | Typed contract bridge — implements frozen specs from AI Workspace |
| `packages/db` | D1 schema + query helpers |
| `packages/rbac` | Role-based access control |

---

## Infrastructure

100% Cloudflare: Workers + Pages + Queues + D1 + KV + R2 + Vectorize + Durable Objects.

No Supabase. No Redis. No VPS in the product plane. (DECISION 22)

---

## Live surfaces

| Surface | URL |
|---|---|
| App | https://app.integratewise.ai |
| Gateway | https://gateway.integratewise.ai |
| Marketing | https://integratewise.ai (external repo) |

---

## Quick start

```bash
# Install
pnpm install

# Run web app (localhost:3001)
pnpm --filter @integratewise/web dev

# Type check
pnpm typecheck

# Lint
pnpm lint

# Test
pnpm test

# Deploy a worker
cd services/gateway && npx wrangler deploy --config wrangler.toml
```

---

## Deployment

- Frontend: Cloudflare Pages (auto-deploys on push to `main`)
- Workers: `npx wrangler deploy` from each service directory
- Secrets: Cloudflare Dashboard only — never in Git

---

## Architecture source of truth

Architecture, doctrine, DECISIONs, and capability specifications are maintained in:

**[integratewise-ai-workspace](https://github.com/NirmalPrinceJ/integratewise-ai-workspace)**

The contract bridge between the two repositories is `packages/types`. When AI Workspace freezes a contract, `packages/types` is updated to match.

---

**Company:** IntegrateWise LLP, Bengaluru, India
**Founder & CEO:** Nirmal Prince J
