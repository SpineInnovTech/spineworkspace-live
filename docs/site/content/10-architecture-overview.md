# Platform Overview: Spine Workspace Architecture

## The Canonical Hierarchy

```
One Auth → Adaptive Spine → Projection Engine → Workbench → Twin →
Capability Fabric → Governance → Execution → Verify → Reconcile → Spine
```

## Core Concepts

### 1. One Auth
- Single authentication surface
- All authorization flows through unified permission layer
- No surface owns its own auth

### 2. Adaptive Spine
- **Durable continuity substrate** underneath all projections
- The Spine is the contract; no UI surface owns its own database
- Per-tenant D1 operational Spine; Neon controls tenant
- Never disposable cache — authoritative state plane

### 3. Projection Engine
- Resolves projections based on: identity × role × department × industry × entity × intent × active context × permissions × entitlements × signals × capabilities × policy
- Many contextual projections (role × department × industry × entity × intent × context)
- Projection invalidation keys: `CURRENT/STALE/FAILED` states

### 4. Workbench
- Core, first-party domain projection modules
- 12 role workbences × 21 subdomains = 252 first-party projections max
- Each contributes declarative domain behavior via `packages/workbenches/<domain>/`
- Plugins = optional extensions (separate from core workbenches)

### 5. Twin
- Contextual intelligence: Context Assembly + Retrieval + Memory + Reasoning + Research + Explanation + Preparation + Proposal + Coordination + Monitoring
- Never acts without approval — prepares, humans approve
- Context Bundle: operational truth + knowledge + memory + signals + evidence

### 6. Capability Fabric
- Capability registry/resolution/invocation contracts
- What may be done, versus Governance (whether it may be done)
- Capability → Connector/Provider → Execution → Reconciliation

### 7. Governance
- **Hard gate** between capability resolution and Hermes execution
- Three mutually exclusive states: `allowed | approval_required | blocked`
- Evaluates: policy compliance, risk threshold, tenant isolation, credential scope, data residency, approval chain

### 8. Hermes
- Execution engine; produces `RuntimeResult<T>`
- Carries SourceProvenance on all derived results
- Two-gate execution: pre-authorized `allowed` vs human `approval_required`

### 9. Four Flows

| Flow | Description |
|---|---|
| **Activation** | Onboarding: bringing new users, entities, and contexts into the Spine |
| **Hydration/Sync** | Keeping projections fresh: rehydrating from Spine, syncing signal updates |
| **Work** | Core loop: intent → capability → governance → Hermes → provider → outcome |
| **Cognitive Proposal** | Twin proposes; human approves; outcome flows back through reconciliation |

### 10. 18-Layer Chain

| Layer | Description |
|---|---|
| 1 | External Ecosystem (APIs, SaaS, connectors) |
| 2 | Connector / OAuth / Provider Runtime |
| 3 | Normalization (provider → canonical Spine) |
| 4 | Spine Store (D1 per-tenant, Neon control-plane) |
| 5 | Knowledge (documents, evidence, chunks, provenance) |
| 6 | Memory (reviewed continuity, decisions, commitments) |
| 7 | Signals (real-time data from connected systems) |
| 8 | Context Compiler (Active Context Bundle materialization) |
| 9 | Projection Resolver (identity × role × dept × industry × entity × intent × context) |
| 10 | Capability Resolution (what may be done) |
| 11 | Governance (allowed/approval_required/blocked) |
| 12 | Hermes (execution engine; RuntimeResult<T>) |
| 13 | Provider (actual external API call) |
| 14 | Reconciliation (verify provider state; reconcile outcomes) |
| 15 | Promotion (lessons → memory; evidence → Spine) |
| 16 | Projection Refresh (recompile workspace view) |
| 17 | Workbench Render (present to user) |
| 18 | Adaptive Spine (durable continuity underneath all layers) |

### 11. Stop-Ship Rules (24 rules)

Key rules (see full list in documentation):
1. No AI direct DB access (server-only packages conventional boundary)
2. Spine is the single source of truth (no surface owns its own DB)
3. Governance is a hard gate (never bypass)
4. Twin never acts without approval
5. L1/L2/L4/L7 never in user UI
6. All credentials/server-side secrets never transitively reach browser
7. TypeScript strict mode on all packages
8. No new platform concepts without architecture review
9. Consolidate into existing monorepo first (no new top-level apps)
10. Client/server import boundaries desired
11. D1 operational Spine per-tenant; Neon controls tenant
12. R12 boundary rule: D1→Neon migration with validateBoundaryGuard()
13. Evidence creation blocks but audit delivery async via outbox
14. Two-gate execution: pre-authorized `allowed` vs human `approval_required`
15. Policy-preauthorized flow respects `allowed`; human overrides to `approval_required`
16. No "Allow/Approve/Deny" in marketing surfaces (vocab: `allowed | approval_required | blocked`)
17. 12 role workbenches × 21 subdomains = 252 max projections
18. 9 named flows with promotion gate
19. 18-layer chain must resolve without broken links
20. MCP tools must map to governed capabilities (not direct provider calls)
21. Projection invalidation keys must include `CURRENT/STALE/FAILED` states
22. Source provenance must be encoded on all derived results
23. 7-phase go-live sequence must complete before production
24. Zero-trust: never trust, always derive

### 12. 7-Phase Go-Live Sequence

| Phase | Description |
|---|---|
| 1 | Discover: map the ecosystem, inventory all systems, define the Spine contract |
| 2 | Install: set up the Adaptive Spine, configure auth, provision tenants |
| 3 | Onboard: bring the first team/contexts into the workspace |
| 4 | Activate: enable the first projections, activate the Twin |
| 5 | Execute: first governed actions flow through the complete chain |
| 6 | Reconcile: outcomes reconcile; lessons promote to memory |
| 7 | Continue: the runtime loop is established; ongoing discovery/continue |

## Key Files

- `AGENTS.md` — Deploy config + architecture authority (Manual v1.1 supersedes architecture SSOT)
- `Spine Workspace — Canonical Product & Runtime Manual.md` — Manual v1.1 (20 Aug 2026); single authoritative doc
- `wrangler.toml` — Root Cloudflare config
- `services/hermes/wrangler.toml` — Hermes prod profile
- `services/govern/wrangler.toml` — Governance
- `scripts/release/deploy-platform.sh` — Canonical core release deployer
- `scripts/release/validate-platform-deployment.sh` — Platform Lock v1.0 validation
- `packages/workbenches/` — 12 role workbenches
- `packages/core/` — IDs, errors, result types, shared primitives
- `packages/runtime/` — Cloudflare bindings, env, request/tenant context