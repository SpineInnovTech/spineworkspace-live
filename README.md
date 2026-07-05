# integratewise-live

**Deployable runtime for IntegrateWise: gateway, services, workers, SDK, APIs, and frontends.**

This repository contains everything that runs in production. Architecture, doctrine, ADRs, capability specifications, and platform contracts live in [`integratewise-ai-workspace`](https://github.com/NirmalPrinceJ/integratewise-ai-workspace) — the canonical source of truth for what this repo implements.

---

## What this repo contains

<<<<<<< HEAD
## Live Surfaces

| Surface            | URL                                                                | Purpose                                                                        |
| ------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| App                | [app.integratewise.ai](https://app.integratewise.ai)               | Authenticated workspace and product experience                                 |
| Platform Landing   | [platform.integrate-voice.ai](https://platform.integrate-voice.ai) | Public platform landing page and founder metrics dashboard                     |
| Marketing (public) | [integratewise.ai](https://integratewise.ai)                       | Public site and signup funnel (external repository: `integratewise-marketing`) |
| Gateway            | [gateway.integratewise.ai](https://gateway.integratewise.ai)       | Single ingress for API traffic                                                 |

## What This Repo Contains

This repository is the active IntegrateWise monorepo.

- **Main product SPA:** `apps/web` contains auth, onboarding, docs entry points, and workspace UI.
- **Gateway-first backend:** `services/gateway` routes requests to the rest of the Cloudflare Worker stack.
- **Spine-centered architecture:** structured tools, unstructured knowledge, and AI interactions all feed the same system of context.
- **Governed AI execution:** the system can think, propose, and prepare actions, but execution stays approval-gated.
- **Customer support intake:** enquiries, newsletter, support, and feedback are handled through the live Gateway + admin-backed support model.

## Memory & Logging Architecture

**Continuity Bridge maintains two classes of memory:**

### Tenant Memory (Cloud-first)

- **User/Tenant data:** All entity data, signals, decisions, and context stored in the Spine (D1 for edge, Fortress for SSOT)
- **Activity logs:** Comprehensive audit trail recorded in Cloud-native tables (`audit_logs`, `governance_audit_log`, `spine_audit_log`)
- **Access:** Read-only for external AIs (ChatGPT, Claude, Perplexity) via MCP; write-gated for internal systems (TriageBot, Consolidation)
- **Governance:** Every action (propose, approve, execute) is logged with actor, timestamp, reasoning, and outcome

### System Memory (Cloud-only, per-tenant isolated)

- **Consolidation lifecycle:** Memory triage (via TriageBot), promotion (staging → active), aging (decay), and archival
- **No local agent state:** v0 internal memories are isolated to development only
- **Encryption:** Free/personal user data encrypted in vault; Fortress SSOT for enterprise
- **Compliance:** Per-tenant isolation ensures GDPR/SOC2 compliance

**All logs flow through Cloudflare:**

- Direct writes: services write to Spine D1 + Fortress Supabase
- Queue-mediated: normalizer, pipeline, and consolidation jobs enqueue → process → commit to Cloud
- No local logging beyond development console; production is 100% Cloud audit trail

For logging details, see [`docs/operations/LOGGING_AND_AUDIT.md`](docs/operations/LOGGING_AND_AUDIT.md).
=======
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
>>>>>>> origin/claude/projection-facade-layer-o3yg9o

---

## Infrastructure

100% Cloudflare: Workers + Pages + Queues + D1 + KV + R2 + Vectorize + Durable Objects.

<<<<<<< HEAD
- **Master End-to-End System Contract:** [`docs/FINAL_E2E_SYSTEM.md`](docs/FINAL_E2E_SYSTEM.md)
- **Product front door:** [`docs/architecture/PRODUCT_ARCHITECTURE.md`](docs/architecture/PRODUCT_ARCHITECTURE.md)
- **Workbench doctrine:** [`docs/architecture/WORKBENCH_DOCTRINE.md`](docs/architecture/WORKBENCH_DOCTRINE.md)
- **Spine data model:** [`docs/architecture/SPINE_MODEL.md`](docs/architecture/SPINE_MODEL.md)
- **Layers & stages:** [`docs/architecture/USER_SYSTEM_JOURNEY_BLUEPRINT.md`](docs/architecture/USER_SYSTEM_JOURNEY_BLUEPRINT.md)
- **Locked decisions, services, bindings:** [`AGENTS.md`](AGENTS.md)

Product plane is 100% Cloudflare (D1/KV/R2/Vectorize/AI Search/Durable Objects). The Twin is
Cloudflare-native (`services/iw-agent-runtime`).

## The Product in Two Perspectives: User Views vs. Systems Engine

IntegrateWise is documented and understood through two distinct dimensions:

### 👤 1. The User Views (Operating Surface)

This is what the user experiences, designed to eliminate information overload and present a unified workspace:

- **The Onboarding Flow (`OnboardingFlow.tsx`)**: A ~2-minute guided path where users seed workspace goals and authorize tools (creating instant tenant context).
- **The Domain Workbenches (`DepartmentWorkbench.tsx`)**: Dense, configuration-driven surfaces mapped to specific departments (Customer Success, Sales, RevOps, BizOps) displaying role-scoped metrics, entity timelines, and health rings.
- **The Command Palette (`CommandPalette.tsx` / `⌘K`)**: A quick-action bar for live Spine entity search, quick navigation, and action creation.
- **The L2 Cognitive Drawer (`⌘J`)**: A floating panel housing the proactive **Think** reasoning tool, the **Triage Inbox** for Flow C human review, and real-time operational **Signals / Approvals (HITL)**.
- **The Playbook Boundary**: When actions are approved, the user is handed a functional, client-side executable **Playbook (JSON)** to run locally, protecting security credentials.

### ⚙️ 2. The Systems Side (Backend Engine)

This is the serverless Cloudflare Workers infrastructure driving the workspace:

- **Ingestion Ingress (`CONNECTOR` / Loader)**: Secure webhook receivers and scheduled API pullers that enqueue raw events without running data-transformation logic.
- **8-Stage Pipeline (`PIPELINE` / Normalizer)**: A queue consumer that classifies, refining-filters, and neutralizes incoming raw data into standard resource schemas.
- **Edge Memory Plane (D1 & KV)**: Holds indexed SQLite domain tables (`decide_data`, `build_data`, `grow_data`, `run_data`, `cross_data`) and hot entity KV caches, serving the Twin's morning context builder in milliseconds.
- **Fortress DB (Supabase SSOT)**: Authoritative row-level-isolated PostgreSQL backend. Direct writes/queries from downstream workers are prohibited; all updates must proxy through the pipeline's `/api/v1/db-proxy` endpoint.
- **Zero Trust Service Bindings**: Downstream workers are unexposed to the public internet, routing requests internally via Cloudflare edge bindings. Public traffic enters strictly through the **Gateway** (`gateway.integratewise.ai`).
=======
No Supabase. No Redis. No VPS in the product plane. (DECISION 22)
>>>>>>> origin/claude/projection-facade-layer-o3yg9o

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

<<<<<<< HEAD
Open [http://localhost:3000](http://localhost:3000).

### Run with live backend services

Set the frontend environment values first:

- `VITE_API_BASE_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

See [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md) for the full local setup flow, Cloudflare deployment notes, and environment wiring.

## Code Hygiene

**Attribution and Borrowed Code**

If code is adapted from external sources (open-source libraries, examples, or reference implementations), always:

1. **Document the origin** — add a comment at the top of the file or function:

   ```typescript
   // Based on: https://github.com/example/library (MIT License)
   // Adapted for tenant isolation and Cloud-first architecture
   ```

2. **Link to the source** — include the repository URL and license

3. **Note modifications** — explain what was changed for our use case

All code should be original, well-documented, and free of licensing conflicts. If in doubt, open an issue or reach out to the team.

**Development Best Practices**

- **Cloud-first:** All logs and state go to Cloudflare (D1/KV/Supabase) — no local file storage
- **Per-tenant isolation:** Never store shared state; all queries filter by `tenant_id`
- **Zero console.error in production:** Use the audit trail and governance logs instead
- **Type-safe:** Keep `pnpm typecheck` at 0 errors
- **No secrets in code:** Use environment variables + Cloudflare secure storage

=======
>>>>>>> origin/claude/projection-facade-layer-o3yg9o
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
