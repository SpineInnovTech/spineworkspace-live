# IntegrateWise — Platform (what makes the product real)

> **Scope.** The runtime: services, stores, capabilities, contracts, environments.
> What the _user_ experiences is [`PRODUCT.md`](PRODUCT.md); how it all flows is
> [`LOGICAL_VIEW.md`](LOGICAL_VIEW.md).
>
> **Authority.** Derived view for orientation. Doctrine is
> [`architecture/ARCHITECTURE_LOCK.md`](architecture/ARCHITECTURE_LOCK.md) — if
> they disagree, the lock wins. Live wiring status is
> [`architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md`](architecture/COMPONENT_WIRING_LEDGER_2026-07-29.md).

---

## 1. One platform rule above all

**Everything enters through the Gateway.** Internal services are not public
endpoints. The browser never touches a database, a Worker, or a provider directly.

Deployment target is **Cloudflare** (Workers + Pages). Not Vercel, not Netlify,
not Heroku.

## 2. The two stores — this distinction drives everything

|                  | **Canonical Spine**                                                                    | **Operational Spine**                                           |
| ---------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Backing**      | Neon Postgres — project `Data-Spine`                                                   | Cloudflare D1 `integratewise-spine-cache`, KV, Vectorize        |
| **Holds**        | Approved entity state, versions, relationships, evidence, audit, **promotion records** | Projections, hot context, receipts, idempotency, semantic index |
| **Role**         | **The only structured source of truth**                                                | **Rebuildable cache — can never become a second truth store**   |
| **Who reads it** | The pipeline writer, promotion                                                         | **User-facing views read here**                                 |

Memory follows the same split: **operational memory** (gateway + KV/D1 cache) is
promoted to **canonical memory** through a governed Hermes step.

## 3. Services (the release lane)

Deployed by **one** path only — `Release Core Workers`
(`.github/workflows/deploy-workers.yml`), manually dispatched, test-first, in a
fixed dependency order with **gateway always last**:

```
pipeline → connector → mcp-connector → connector-sync → knowledge → continuity
→ intelligence → workflow → provider-management-mcp → integration-management-mcp
→ spine → mcp-pool → twin-orchestrator → iw-agent-runtime → webhook-ingress
→ gateway
```

Order is not cosmetic: a Worker must be deployed **before** anything that binds
it, or the dependent deploy fails on a dangling reference.

| Service                                                 | Role                                                        |
| ------------------------------------------------------- | ----------------------------------------------------------- |
| `gateway`                                               | Single front door: auth, tenant resolution, policy, routing |
| `pipeline`                                              | LOAD → NORMALIZE → STORE; canonical writer                  |
| `spine`                                                 | Canonical Spine + Neon Workbench projections                |
| `connector`, `connector-sync`                           | Provider connections and sync jobs                          |
| `mcp-connector`                                         | **Public** 19-tool MCP at `mcp.integratewise.ai`            |
| `mcp-pool`                                              | **Internal** Capability Fabric (55 capabilities)            |
| `intelligence`, `iw-agent-runtime`, `twin-orchestrator` | THINK, Twin runtime, orchestration                          |
| `knowledge`, `continuity`                               | Knowledge bank, active context                              |
| `workflow`, `webhook-ingress`                           | Workflow engine, signed inbound events                      |

## 4. Capability Fabric — 55 internal capabilities

| MCP                          | Capabilities                                                 |
| ---------------------------- | ------------------------------------------------------------ |
| `provider-management-mcp`    | **15** — `provider.*`, `apps.*`, `connections.*`, `oauth.*`  |
| `integration-management-mcp` | **28** — `connectors.*`, `sync.*`, `webhooks.*`, `schemas.*` |
| `task-management`            | **12** — `tasks.*`                                           |

The Pool resolves a capability → target, enforces governance, checks health and
versions, then routes. **The Pool is Customer Zero / Platform only and is never
published.**

## 5. The two public surfaces (and the one that is not public)

| Surface                     | Audience                 | Contract                                      |
| --------------------------- | ------------------------ | --------------------------------------------- |
| **IW-Spine-Network MCP**    | Users / external clients | Exactly the **19 IW Spine Tools**             |
| **IW-Spine-Network Plugin** | Users, inside an AI host | MCP-backed app + launch path to the Workbench |
| **MCP Pool**                | **Internal only**        | 55 capabilities — never published             |

Public read-only catalogue: `/api/v1/platform`, `/packages`, `/services`,
`/endpoints`, `/openapi.json`. It may describe Gateway contracts but must never
reveal Worker bindings, service addresses, credentials or tenant connections.

## 6. How a frontend connects

1. **Build time** — exactly one variable: `NEXT_PUBLIC_IW_API_URL`
   (server-side SSOT: `PLATFORM_API_BASE_URL`).
2. **Bootstrap (public, pre-auth)** — `GET /api/v1/platform/client-config`
   returns base URL, auth provider, **publishable** keys, feature flags, runtime
   profile. Never secrets.
3. **Auth** with the returned provider.
4. **First authed call** — `GET /api/v1/workspace/discovery`.
5. **All data** via the Gateway; capabilities via `resolve → prepare immutable
plan → approve`.

## 7. Environments

Three surfaces: local `dev`, demo `test`, live `prod` (`production` is an alias
only). **Test and prod must never share** KV, Queues, D1, R2, Vectorize, Durable
Objects, secret stores or service bindings.

Enforced by:

```bash
pnpm check:binding-isolation      # shared / unusable / prod-in-test bindings
pnpm release:check -- --environment test
pnpm release:deploy -- --environment test --service core --dry-run
```

Production additionally requires `--confirm-production`,
`CLOUDFLARE_API_TOKEN`, and CI.

## 8. Governance is a hard gate

No approval token → no external mutation. Agent actions with outside effects go
`prepare_action` → `approve_action`, and every decision is audited. Model or
provider choice never bypasses this.

## 9. Model and provider agnostic

Model ids are namespaced `provider/model` and routed behind one interface:
`@cf/*` → Cloudflare Workers AI (free, no key); `openrouter|anthropic|openai|x-ai/*`
→ OpenRouter. Selection is config-driven with an **explicit, reported** fallback
chain — never a silent substitution. Provider names never appear in app logic;
keys are Secrets Store bindings.

## 10. Secrets

All secrets are Cloudflare Secrets Store bindings — never in code, never in a
committed `.env`. Server env access goes through `packages/config` (the SSOT);
no service reads `process.env` ad hoc.
