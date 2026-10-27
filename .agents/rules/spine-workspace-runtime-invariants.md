# Spine Workspace Canonical Runtime & Naming Invariants

**Scope:** Workspace-specific to `spineworkspace-live`  
**Purpose:** Preserve the architectural and namespace decisions already established for Spine Workspace. These are constraints, not suggestions.

---

## RULES

### 1. Canonical Hierarchy
- **Parent company:** Spine InnovTech Private Limited (display: Spine InnovTech)
- **Product/platform/brand:** Spine Workspace
- **Human-facing name:** "Spine Workspace"
- **Compact technical form:** "SpineWorkspace" only where needed
- **Machine namespace:** `spineworkspace`
- **GitHub:** `SpineInnovLabs/spineworkspace-live`
- **Domain:** `spineworkspace.com`
- **IntegrateWise:** Retired brand. Not a live product or parent name. Leftover `integratewise-*` Cloudflare IDs are inventory only.

### 2. No New SpineWorkspace Namespace
- Do not introduce new:
  - `integratewise`
  - `SpineWorkspace`
  - `SPINEWORKSPACE`
  - `@integratewise/*`
  - `integratewise-*` infrastructure names
- Existing legacy infrastructure identifiers may remain temporarily only where migration compatibility requires them.
- New runtime/infrastructure identities must use `spineworkspace-*`.

### 3. Do Not Blindly Rename Live Infrastructure
- Worker/resource migration must follow:
  $$\text{discover} \longrightarrow \text{classify dependencies} \longrightarrow \text{create canonical replacement} \longrightarrow \text{migrate/rebind} \longrightarrow \text{verify} \longrightarrow \text{drain legacy} \longrightarrow \text{retire}$$
- Never use repo-wide `sed`-style replacement against live D1/KV/R2/queues/DO/secrets/tenant identifiers.

### 4. External Systems Remain Source Authority
- Salesforce/GitHub/Gmail/Stripe/etc. remain authoritative for the records they own.
- Spine is NOT "truth".
- Spine = governed operational business context.
- Supermemory = historical / episodic / continuity context.
- Twin and Workbench consume both context planes.

### 5. Host Connected Environment Is First-Class
- Host means ChatGPT, Claude, Devin, Cursor, Kiro, Copilot, etc.
- Tools/providers are not hosts.
- Host Connected Environment includes:
  agents, models, skills, workflows, automations, schedules, tasks, MCP servers, plugins, connected apps, native tools, browser/computer use, sandboxes/runtimes, memory/context surfaces, resources.
- Do not enumerate/persist every MCP/plugin raw tool unless needed for execution.
- Persist broad capability classes + provenance/authority/health.

### 6. Host-First Resolution Precedence
1. Confirmed host-native capability
2. Spine canonical operational context
3. Spine Workspace-managed live capability
4. Spine cache/historical projection
5. `activation_required`
6. `unavailable`

### 7. Discovery Is Not Eligibility
- `platform.host_environment_inventory` = everything discovered in the host estate, including unavailable/unauthorized assets.
- `spine.connection_binding` = only assets authorized, healthy, and eligible for resolution/execution.
- Do not turn declared/discovered assets into executable routes without authority/health evidence.

### 8. Capability Registry Is a Projection of Connected Reality
- Do not seed wishlist capabilities and assume providers exist.
- Discover host/managed connections first.
- Derive semantic capabilities from confirmed connected state.
- Register only confirmed routes.
- Missing providers should resolve as `activation_required` / `unavailable`.

### 9. Execution Invariant
$$\text{Capability} \longrightarrow \text{Governance} \longrightarrow \text{Hermes/execution runtime} \longrightarrow \text{provider/host} \longrightarrow \text{outcome event} \longrightarrow \text{observation} \longrightarrow \text{verification/reconciliation} \longrightarrow \text{canonical context update} \longrightarrow \text{projection refresh}$$

### 10. Approval Is Mandatory for Consequential Writes
- Reads may be allowed by policy.
- Mutating/high-risk capabilities must remain `approval_required` where policy specifies.
- Never infer authorization from connectivity alone.

### 11. Work Is the Durable Coordination Unit
- Meaningful human/Twin/agent/workflow execution should carry `work_id`.
- Twin does not autonomously own consequential work.

### 12. Worker Migration Safety
- During namespace migration, migrate leaf/dependency workers before ingress.
- Reuse existing resource IDs initially.
- Do not combine worker rename + data migration in one cutover.
- Do not delete legacy worker until:
  - No domains/routes
  - No inbound service bindings
  - No cron
  - No queue ownership
  - No DO dependency
  - No recent traffic

### 13. Queue/Cron Single-Owner Invariant
- Never allow legacy and `spineworkspace` workers to consume the same queue or own the same schedule simultaneously.
- Cutover:
  $$\text{disable old} \longrightarrow \text{enable new} \longrightarrow \text{send proof event/job} \longrightarrow \text{verify one execution} \longrightarrow \text{observe} \longrightarrow \text{retire old}$$

### 14. Stateful Resource Migration
- D1/KV/R2/queues/DO migrations are separate Phase-2 work.
- For D1:
  $$\text{create} \longrightarrow \text{migrate schema} \longrightarrow \text{copy} \longrightarrow \text{verify counts/checksums} \longrightarrow \text{final delta/quiesce} \longrightarrow \text{swap database\_id} \longrightarrow \text{verify} \longrightarrow \text{retain rollback copy}$$
- Never rename Terraform state keys or production resource identifiers without state migration/import proof.

### 15. Secrets
- Never print/extract secret values unless unavoidable.
- Prefer account Secrets Store references.
- Remember `secrets_store_secrets` are not necessarily inherited across wrangler envs.
- Secret-plane changes do not change reviewed source SHA.

### 16. Supermemory
- Canonical container tag should be `spineworkspace`.
- Do not ingest raw transcript firehose by default.
- Prefer curated markdown/session summaries.
- Supermemory augments continuity/context; it never becomes operational authority.

### 17. Historical Compatibility
- `iw-*`, `IW_*`, `iw_*` and `iw-customer-zero` are transitional compatibility identifiers.
- Do not create new usages.
- Migrate with dual-read/dual-register compatibility where necessary, then remove.

### 18. Repository Identity
- Canonical repo: `SpineInnovLabs/spineworkspace-live`
- Local canonical path: `~/Github/spineworkspace-live`
- Do not restore old `integratewise-live` repo/path references except explicit temporary compatibility shims.

### 19. Evidence Over Assumption
- Always verify deployed worker bindings, domains, queues, crons, resource IDs, and live behavior before declaring migration complete.
- Repo configuration alone is not proof of deployed state.
- Document blockers and partial states honestly.

### 20. Do Not Reinvent Architecture Vocabulary
- Extend existing canonical contracts/ADRs/gap register.
- Before adding a new runtime abstraction, check whether an equivalent Spine/One Access/Capability/Governance/Work/Context contract already exists.

### 21. Governed Model Routing Invariant (Backend Intelligence & Agent Swarms)
- Never use raw `fetch()` or direct, unmediated provider SDK clients for LLM generation/inference in backend workers or agent pipelines.
- All model execution across intelligence, twin orchestrators, and background tasks must resolve through `@spineworkspace/model-gateway` via `createTenantModelGateway(env, tenantId, options)` or governed bootstrap routes.
- This guarantees tenant isolation, token quota accounting, credential security, and host-derived model precedence.

### 22. Direct Edge SQL Write Annotation Invariant (Rule R13)
- The Business Context Spine pipeline is the canonical write authority. Direct SQL writes in edge services (e.g. `services/gateway`) to edge projection tables must not be introduced unannotated.
- If an edge write is strictly necessary for local cache or onboarding projection, it MUST be annotated with `// EDGE_PROJECTION_WRITE` directly above the query to satisfy the architectural conformance checker (`pnpm check:architecture`).

### 23. Five-Scope Memory Hierarchy & Zero-Auto-Promote Invariant
- The logical memory model comprises 5 distinct scopes:
  $$\text{personal} \longrightarrow \text{conversational} \longrightarrow \text{agent} \longrightarrow \text{org\_staging} \longrightarrow \text{org\_published}$$
- Physical D1 tables:
  - `personal_memory`: `personal` (human user custody, strictly private).
  - `agent_memory`: `conversational` (ephemeral session/thread) + `agent` (Twin/agent scratchpad).
  - `org_memory`: `org_staging` (candidate) + `org_published` (governed truth, indexed via Vectorize).
- **Zero Auto-Promote:** AI-sourced memories (from twin, agent, chat, triage) must unconditionally land in `staging`. High confidence never authorizes auto-promotion to organizational truth.

### 24. The Triage Law Invariant
- *"Triage classifies. Governance decides. The Pipeline promotes. Spine owns organizational memory. Twin consumes the governed result."*
- Triage Bot operates as a cognitive intake filter. It classifies raw signals, redacts PII/secrets, extracts candidate insights, and scores against the 7 promotion signals into `staging`.
- Triage must never have database bindings or write authority to canonical entities, approved organizational memory, or policy grants.

### 25. Protocol Separation: MCP vs. ACP
- **MCP (Model Context Protocol):** Governs AI ↔ Tool / Resource / Capability interaction (the 29 ratified semantic tools).
- **ACP (Agent Continuity Protocol):** Governs Agent ↔ Agent and Agent ↔ Twin handoffs of Work + Context envelopes over the Continuity Bridge.
- Neither MCP nor ACP grants organizational execution authority. All consequential actions require Governance review and minted approval tokens.

### 26. Core Product Positioning & Wedge Invariant
- Canonical pitch: *"Spine Workspace is a shared workbench where people and their AI twins work from the same business context—across the tools they already use. One workbench for you and your AI twin. Shared business context across your tools, with boundaries intact."*
- In external communications and pitch applications (e.g. YC W27), lead with a concrete recurring workflow and role (e.g. Customer Success Account Renewal Risk), demonstrating how teams carry work across tools without losing context or acting beyond authority.

### 27. Parameterized `spinenetworkMCP` Contract Invariant — Never a Bare Runner (Rule R27)
- Every host/client MCP configuration, bridge execution (`scripts/spineworkspace-mcp-bridge.mjs`), proxy (`apps/web/app/api/mcp/route.ts`), OpenAPI spec (`apps/web/app/api/mcp/openapi.json/route.ts`), onboarding host card (`apps/web/components/onboarding/discover-onboarding.tsx`), and `ConnectHostDrawer` (`apps/web/components/platform/connect-host-drawer.tsx`) MUST use the parameterized `"spinenetworkMCP"` contract:
  - `SPINEWORKSPACE_MCP_URL` = `https://mcp.spineworkspace.com`
  - `SPINEWORKSPACE_TENANT_ID` = `{tenant_id}` (required)
  - `SPINEWORKSPACE_ORGANIZATION_ID` = `{org_id}` (required)
  - `SPINEWORKSPACE_CLIENT_ID` = `{client_id}` (required)
  - `SPINEWORKSPACE_ACCOUNT_ID` = `{account_id}` (optional)
- The legacy bare runner URL `https://mcp-gateway.spineworkspace.com/mcp` is strictly forbidden across active runtime and UI surfaces.

### 28. MCP Pool Convergence & Dynamic Tenant Binding Invariant (Rule R28)
- The MCP Pool (`packages/contracts/src/platform/workbench-mcp-pool-evidence.ts`, `services/gateway/src/workbench-mcp-pool.ts`, `apps/web/components/platform/mcp-pool-panel.tsx`) is NOT a duplicate MCP spawner that recreates or restores third-party MCP servers per user.
- It projects the parameterized `spinenetworkMCP` endpoint, the **29 ratified semantic tools** (`SPINE_NETWORK_RATIFIED_TOOLS` across `Context & Knowledge Read`, `Work & Operational`, and `Governed Action & Continuity`), and discovered host environments enforcing `Discovery ≠ Eligibility` (`discovered_only` vs `eligible_bound`).
- `Spine MCP` in `services/mcp-pool/src/registrations.ts` must remain dynamically bound (`allowedTenants: []`), never restricted to `["iw-customer-zero"]` (`ADR-2026-10-08-02`).

### 29. 13-Domain Product Site Doors, Domain-Contextual Pricing & Domain-Driven Onboarding Invariant (Rule R29)
- Product site navigation (`apps/marketing/lib/site-structure.ts`) is locked to 6 top-level items: `Home`, `Platform`, `Product`, `Solutions` (all 13 canonical domain doors), `Features`, and `Sign in` (never generic top-level `Pricing` or `Sign up`).
- Pricing is strictly domain-contextual across 4 tiers (`Starter`, `Growth`, `Enterprise`, `Custom`) with integer-cent 20% annual math (`packages/workbench-config/src/domain-pricing-contract.ts`).
- Onboarding (`apps/web/components/onboarding/discover-onboarding.tsx`, `apps/web/app/onboarding/page.tsx`, `apps/web/lib/auth/marketing-entry.ts`) derives the domain projection from `?solution=<slug>` / `?entry_domain=<slug>` / `?domain=<slug>` across all 13 canonical domains and MUST NOT render a manual role-picker radio grid (`input[type="radio"][name="work-role"]`).

### 30. 13-Domain Workbench Single App Shell & Native Domain Views Invariant (Rule R30)
- All 13 operational domain projections render inside a single `[data-testid="ia-app-shell"]` (`apps/web/components/shell/app-shell.tsx`) under the fixed sidebar (`Home`, `My Work`, `Work`, `Communications`, `Personal`, `Platform`, `Administration`).
- Native domain views (`CSAtRiskView`, `ProductEngineeringDeploymentsView`, `ProductEngineeringCodeReviewsView`, `ProductEngineeringIncidentQueueView`) must remain bound in `apps/web/components/l1/domain-view-runtime-resolver.tsx` with zero generic stub fallbacks.

### 31. Cross-Host Development Agent Continuity Plane & Thin Dot-Folder Invariant (Rule R31)
- No coding agent (`antigravity`, `cursor`, `kiro`, `claude-code`, `codex`, `devin`, `opencode`, `windsurf`) starts or ends as a silo (`docs/canon/DEVELOPMENT-AGENT-CONTINUITY.md`).
- Session start: run `pnpm continuity:read` (`node scripts/agent-continuity.mjs read`) to read `docs/continuity/LATEST-HANDOFF.md`, `$SPINE_VAULT/iw-spine-memory/LATEST.md`, and `origin/continuity/sessions:LATEST.md`.
- Session end: run `pnpm continuity:handoff` (`node scripts/agent-continuity.mjs handoff`) to write a secret-redacted, home-path-redacted handoff to `docs/continuity/LATEST-HANDOFF.md` and sync a curated summary card to Supermemory (`containerTag: "spineworkspace"`).
- All primary coding hosts (`antigravity`, `kiro`, `cursor`, `claude-code`, `codex`, `devin`, `opencode`, `windsurf`) must remain registered as first-class adapters in `config/hosts/host-adapters.json`. Per-IDE dot folders are thin projections of `.agents/` and `config/` — never isolated memory silos.

