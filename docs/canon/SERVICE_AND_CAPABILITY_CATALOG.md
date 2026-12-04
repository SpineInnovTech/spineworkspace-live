# Service and Capability Catalog

**Status:** OPERATIONAL MAP — downstream of `docs/canonical/`
**Answers:** _"What does this service own, what must it never do, who calls it,
which profile may invoke it, and is it actually live?"_
**Evidence base:** `docs/canonical/PHASE-1-RUNTIME-INVENTORY-EVIDENCE-2026-09-11.md`
(SHA `d4203ef`), `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`.

---

## How to read the Status column

Maturity follows the controlled vocabulary in the runtime conformance steering:

| Maturity                 | Meaning                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| **Documented**           | Contract/architecture exists in docs                                               |
| **Code present**         | Implementation surface exists in source                                            |
| **Statically verified**  | Build/type/schema/architecture checks pass                                         |
| **Runtime verified**     | Behavior demonstrated in a named environment with traceable evidence               |
| **Production certified** | Required positive/negative/failure/recovery/security/reconciliation scenarios pass |

Per the Phase-1 inventory, **no surface reached Runtime verified or Production
certified**. Unless a row cites newer evidence, assume _Code present — runtime
unverified_. A deployed Worker with zero bindings is **not** available; it is a
stub that fails at runtime.

## Core rule

No service, connector, host, agent, or marketplace bypasses Spine context,
One Access, capability governance, approval, audit, or reconciliation.
`authorization_denied` is terminal — never route around it.

---

## Spine authority layer

| Service / package                           | Owns                                                                                     | Does not own                                 | Status              | Contract / evidence                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------- | ------------------------------------------------------------- |
| `services/spine`                            | Canonical entity store, relationships, timeline, entity resolution, Neon workbench reads | Raw credentials; direct client authority     | Code present        | `schema.sql.ts`, `canonical-store.ts`, `neon-workbench.ts`    |
| `services/signals`                          | Signal lifecycle from KPI evaluation                                                     | Work instantiation (pending consumer)        | Code present        | `packages/spine-schema/src/signal.ts`                         |
| `services/projection`                       | Projection engine — authorized context assembly for Workbench                            | Sidebar/navigation grammar; raw table access | Code present        | `packages/projection-engine`, `packages/projection-contracts` |
| `services/context` `services/context-fetch` | Context assembly/fetch for work surfaces                                                 | Business-context authority (Spine)           | Code present        | `packages/context-contracts`                                  |
| `packages/spine-schema`                     | Canonical TS schema: envelope, KPI, Signal, Work, Business Context                       | Runtime behavior (types only)                | Statically verified | `spine-database-schema.ts`, `kpi.ts`, `work.ts`               |
| `packages/spine-entities`                   | Entity type definitions                                                                  | Storage ownership                            | Code present        | —                                                             |

## Platform capability layer

| Service / package                                                                                   | Owns                                                           | Does not own                                                             | Status                                                                                               | Contract / evidence                                       |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| One Access / `apps/auth` `packages/one-access-ui` `packages/auth`                                   | Identity, session, tenant/workspace/role/profile claims        | Business truth; tool execution                                           | Code present; consolidation pending                                                                  | `docs/canonical/adr/` OneAuth ADRs; `apps/auth/README.md` |
| `services/gateway`                                                                                  | API gateway — auth verification, routing, tenant resolution    | Identity issuance (One Access)                                           | Code present; prod DNS probe failed 2026-09-11                                                       | `scripts/validate/check-gateway-bindings.ts`                       |
| `services/capability` + `packages/capability`                                                       | `CapabilityIntent` resolution; boundary for external execution | Provider details in upstream contracts; bypass of `authorization_denied` | Code present                                                                                         | AGENTS.md Capability-First Canon                          |
| `services/mcp-pool`                                                                                 | Tool registry, discovery, policy-aware routing                 | Customer domain authority; durable federation chain                      | **Code present — pre-wired in-memory router, isolate-local mutation; not completed host federation** | Phase-1 inventory §8                                      |
| `services/mcp-connector`                                                                            | MCP connector deployment surface                               | —                                                                        | **Deployment-declared with zero bindings (2026-09-11)**                                              | Phase-1 inventory §5                                      |
| `services/iw-agent-runtime`                                                                         | Agent runtime surface (AI SDK on DO per ADR-2026-09-03-04)     | Canonical Spine writes                                                   | Code present                                                                                         | ECOSYSTEM.md agent plane                                  |
| `services/provider-management-mcp` `services/integration-management-mcp` `services/ai-provider-mcp` | Model/provider management, integration management MCP surfaces | Business truth                                                           | Code present                                                                                         | —                                                         |
| `services/knowledge`                                                                                | Knowledge base                                                 | Canonical business records                                               | Code present                                                                                         | —                                                         |
| `services/continuity`                                                                               | Continuity assembler; CouchDB memory layer                     | Canonical record ownership                                               | Code present                                                                                         | `docs/canon/01_…CONTRACT.md`                              |
| `services/telemetry` `services/admin` `services/tenants` `services/billing`                         | Observability, admin surface, tenant config, plan/usage        | —                                                                        | Code present                                                                                         | —                                                         |
| `services/conformance`                                                                              | Runtime conformance checks                                     | Granting authority                                                       | Code present                                                                                         | `.kiro/steering/spineworkspace-runtime-conformance.md`     |

## Ecosystem connection layer

| Service / package                                                              | Owns                                                                | Does not own                                                | Status                                                          | Contract / evidence                                  |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| `services/connector` + `packages/connectors`                                   | IW-native adapter execution path, OAuth via Nango, sync routing     | The integration model's center; host-controlled connections | Code present                                                    | AGENTS.md Capability-First Canon §Connector boundary |
| `services/connector-sync` `services/loader`                                    | Sync jobs, data loading from connectors                             | Canonical promotion (pipeline)                              | Code present                                                    | —                                                    |
| `services/normalizer` `services/pipeline` + `packages/normalizer`              | Validation, dedup, trust scoring, canonical write, memory promotion | Skipping triage/governance on memory writes                 | Code present                                                    | `normalizer/normalize.ts`, `canonical-writer.ts`     |
| `services/webhook-ingress`                                                     | Inbound webhooks                                                    | Direct canonical writes                                     | Code present                                                    | —                                                    |
| `services/marketplace-installation` + `marketplace/`                           | Connector/plugin marketplace install surface                        | Raw credential access; automatic action                     | Code present                                                    | —                                                    |
| `packages/omni-router`                                                         | OmniRoute-compatible routing contracts/client (vendored fork)       | Spine authority; user bypass                                | Code present; **audited Twin path bypasses it** (P0, see below) | ADR-2026-09-06-01/-02                                |
| `packages/host-platform-connector` `packages/spineworkspace-mcp-tool-connector` | Host federation + MCP tool connector adapters                       | —                                                           | Code present                                                    | `09-CAPABILITY-FABRIC-AND-ADK.md`                    |

## Agent and continuity layer

| Service / package                                          | Owns                                          | Does not own                                                                                     | Status                                                                                                   | Contract / evidence                   |
| ---------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `services/twin-orchestrator`                               | Twin reasoning, proposals, OODA monitoring    | Writing canonical Spine; self-approval; direct MCP execution                                     | Code present — **P0 gap: specialized Intelligence Twin path executes model-produced MCP steps directly** | Phase-1 inventory §11; `17-` register |
| `services/intelligence`                                    | AI agents, triage, synthesis                  | Direct execution authority; hard-coded bearer fallback (found, needs managed-secret remediation) | Code present — P0 violations flagged                                                                     | Phase-1 inventory §10–11              |
| `services/twin-local`                                      | Local twin surface                            | —                                                                                                | Code present                                                                                             | —                                     |
| `services/agent-registry`                                  | Agent registry                                | Granting authority                                                                               | Code present                                                                                             | —                                     |
| `packages/handoff-adapters` `packages/hermes-spine-memory` | Continuity Bridge handoff/checkpoint surfaces | Canonical business records                                                                       | Code present                                                                                             | —                                     |

## Execution and governance layer

| Service / package                                                                                                                             | Owns                                                                        | Does not own                            | Status                                                                                                                           | Contract / evidence   |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `services/hermes`                                                                                                                             | Governed dispatch, retries, observation, reconciliation, outcome collection | Self-authorization; skipping governance | Code present; **no real-provider execution trace tied to audited SHA; unconditional Connector preflight before route selection** | Phase-1 inventory §11 |
| `services/govern`                                                                                                                             | Authority, risk, approval evaluation, policy enforcement                    | Execution itself                        | Code present                                                                                                                     | —                     |
| `services/workflow` `services/task-management`                                                                                                | Workflow engine, scheduling/cron                                            | —                                       | Code present                                                                                                                     | —                     |
| `services/core-engine` `services/store` `services/schema-ai` `services/huggingface-inference` `services/vercel-mcp` `services/folder-watcher` | Supporting engine/store/schema/inference surfaces                           | —                                       | Code present                                                                                                                     | —                     |

## Frontend applications (`apps/`)

| App                                           | Surface                                                             | Status                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `apps/web`                                    | Main Next.js workbench — `components/l1` projections, fixed sidebar | Code present; visual release gate: `node tests/visual/release-gate.mjs` |
| `apps/vercel-gateway`                         | Private Vercel transport for Web/Marketing calls to the existing Cloudflare Gateway; no public path or independent auth, business-state, or storage ownership | Code present; deployment deferred. Excluded from the eight-service Cloudflare release. |
| `apps/platform`                               | Shared platform capability layer (Connected Ecosystem subsection)   | Code present                                                            |
| `apps/auth` `apps/activation`                 | Auth + activation surfaces                                          | Code present                                                            |
| `apps/workspace` `apps/marketing` `apps/docs` | Workspace app, marketing site, docs                                 | Code present                                                            |
| `services/workbench` + `apps/web`             | Workbench Edge BFF + UI (CF Workers Static Assets; ADR-2026-10-03-01). Browser → Edge → Gateway bindings. Not Vercel product host. | Code present — Edge BFF; Static Assets wiring pending |

---

## File/service state law — no ambiguous files

There are exactly **three acceptable states** for any file or service in this
platform:

| State           | What it must contain                                                                          |
| --------------- | --------------------------------------------------------------------------------------------- |
| **Implemented** | Code + contract + tests + status + proof path                                                 |
| **Planned**     | An explicit stub manifest (template below)                                                    |
| **Deprecated**  | Deprecation notice, replacement, migration/retirement plan, and a "do not extend" instruction |

An **empty file is a defect.** To an agent it reads as unfinished
implementation, safe extension point, accidental omission, or unknown
authority — it manufactures hallucinated architecture. A deployed Worker with
no bindings and no status declaration is the same defect at runtime scale.

### Stub manifest template

Any intentionally unimplemented service or file must carry, at minimum:

```markdown
# Status: Planned — Not Executable

## Purpose

This package will provide [single clear responsibility].

## Owner

[service/domain owner]

## Does not own

[boundaries]

## Upstream dependencies

- [service / contract / identity-policy requirement]

## Downstream consumers

- [service / UI / agent]

## Activation criteria

- [required binding]
- [required schema]
- [required test]
- [required proof]

## Current behavior

No runtime behavior is available.
Agents must not register, route traffic to, or depend on this package.

## Replacement / related contract

[path]
```

## Known incomplete infrastructure (as of 2026-09-11 inventory)

- 49 tracked Wrangler configs; only 24 parse with a root-level executable
  entrypoint; 20 have entrypoints mis-scoped under `[observability.traces]`;
  2 fail TOML parsing. Canonical release script targets 12 Workers.
- Multiple deployed Workers — including MCP Pool and MCP Connector
  deployments — declare **zero bindings**.
- MCP protected-resource metadata reports `private_alpha`; production
  authorization-origin probe returned Cloudflare 522.
- `hermes-runner/main.py` violates Language Law (TypeScript everywhere) —
  rewrite pending.
- Spreadsheet importer drift: committed generated artifacts are the active
  operational input but not canonical source; `check:generated-spreadsheets`
  is red (see AGENTS.md temporary rule).

### Empty/stub sweep — 2026-09-17

All tracked zero-byte files resolved to a declared state:

| File                                                      | Resolution                                                                                                                                                                          |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/doctrine-baseline.json`                          | **Deprecated stub** — ratchet removed in `2448e71b`, file accidentally resurrected empty in `9d644603`; consumers retired (e2e test → `it.todo`, `pre-deploy-verify.sh` V10 → skip) |
| `packages/ui/src/views/home-view.tsx`                     | **Deprecated** — never exported/imported; canonical home surfaces live in `apps/web`                                                                                                |
| `services/intelligence/spineworkspace-spine-cache`         | **Removed** `4e122f0a` — stray zero-byte artifact (a `touch`ed D1 database name); the actual D1 database is unaffected                                                              |
| `apps/docs/_archive/**/DONOR_MIGRATION_REGISTER.mdx` (×2) | **Deprecated** — empty archive placeholders from `ca26542a`                                                                                                                         |

Four tracked zero-byte files remain under `docs/codex-sessions/` —
imported session artifacts kept as historical lineage, not operative
source. Tool-cache empties (`.mimosa/`, `.pnpm-store/`, `*/dist/`) are
untracked.

When the inventory is refreshed, update this section with the new evidence
link — do not soften the wording without the evidence.
