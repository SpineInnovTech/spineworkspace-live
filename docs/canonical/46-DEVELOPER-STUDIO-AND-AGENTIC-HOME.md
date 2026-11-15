# 46 — Developer Studio and Platform Agentic Home

**Class:** Downstream implementation specification — **PROPOSED** (decision **D-05**).
**Date:** 2026-11-15 · **Describes commit:** `106d59ad` (`dev`)
**Governing decisions:** ADR-2026-11-04-01 (two frontend tiers, one Gateway), ADR-2026-11-13-01 (Twin Home
at `/intelligence/twin`; agent contract), ADR-2026-11-13-04 (Platform Console quality bar),
ADR-2026-11-05-01 (Configuration Fabric tenant views), ADR-2026-11-13-02 (Learning Fabric).

## 1. Definition

**Developer Studio** is a capability set of the Platform Console (`apps/platform`), entered from the
existing **Platform Agentic Home** (Twin Home, `/intelligence/twin`). It lets authorized builders configure,
compose, test, preview and prepare releases of Workbench configuration through governed, versioned changes.

It is **not** a separate deployable application for V1, not a second Twin, not a second configuration
authority, and not a replacement for GitHub, Figma, Replit, Lovable, v0 or Claude Code.

```text
Builder ──► Agentic Home (/intelligence/twin) ──► Developer Studio capability
                                                    │
               ┌────────────────┬───────────────────┼──────────────────┬────────────────┐
               ▼                ▼                   ▼                  ▼                ▼
        Domain & role     View / component    Projection &       Integration &     Validation &
        configuration     registry            action mapping     MCP testing       preview
               │                │                   │                  │                │
               └────────── versioned change (Configuration Fabric tenant-view lane) ─────┘
                                                    │
                               Governance approval → GitHub PR (code) / compiled view (config)
```

## 2. Capability map onto existing routes

| Capability                             | Existing route(s) in `apps/platform/app/(shell)`                         | What exists (route description)                                                                                          | Gap                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Agentic Home entry                     | `intelligence/twin`, `intelligence/twin/agents`, `twin` (redirect)       | Twin Home; "Enroll read-only helpers delegated by Twin"                                                                  | PR #810 (AI Home chat shell) open                                                                     |
| Domain and role configuration          | `roles`, `intelligence/domains`                                          | "The role-to-permission policy the Board enforces on the server"; "Review current domain access and manage member roles" | Authoring `RoleProjectionContract`, `ComposedProjectionManifest`, `SuperRoleComposition` (G-45, G-52) |
| View and component registry inspection | —                                                                        | —                                                                                                                        | Read-only view of `43-` registry rows and generated appendix (Missing)                                |
| Application and Canvas composition     | —                                                                        | —                                                                                                                        | Compose views/canvas blocks into a tenant view (Missing)                                              |
| Projection and action mapping          | `configure/mappings`, `configure/routes`, `configure/schemas`            | Provider-object classifications; published API routes and readback paths; canonical objects and schema version           | Map view actions → capabilities → governed commands                                                   |
| Twin capability configuration          | `intelligence/models`, `intelligence/routing`, `intelligence/playground` | Model capabilities from `/v1/contract`; model routes; "prompt and context routing with no inference"                     | Twin capability envelope per role                                                                     |
| Integration and MCP testing            | `developers/playground`, `connections`, `connectors`, `network`          | Playground; connections and connector catalog                                                                            | Scripted MCP/capability test runs with evidence                                                       |
| Workflow configuration                 | `automations`, `pipelines`                                               | "Workflows and triggers registered for this tenant"; normalization observation                                           | —                                                                                                     |
| Automated validation                   | `configure`, `configure/policies`, `configure/versions`                  | Drafts, activation runs, compiled deployment artifact, policy provenance                                                 | Run `validateProjectionComposition` + registry checks on a draft                                      |
| Preview and release preparation        | `configure/versions`, `developers/keys`                                  | Compiled artifact and release id; scoped server credentials                                                              | Preview a draft tenant view as a named role before activation (Missing)                               |
| Adaptation                             | `adaptation`                                                             | Continuity and adaptation state                                                                                          | Auto-Tuning proposals inbox (`35-` §9)                                                                |

## 3. Change lifecycle

```text
Draft (Studio) → Validate (composition, registry, policy, entitlement) → Preview as role
→ Propose → Governance approval → Activate (compiled, hashed tenant view) → Observe → Roll back
```

- Configuration changes compile into the Configuration Fabric tenant-view lane (ADR-2026-11-05-01). They
  declare what will be shown, never what is permitted.
- Code changes leave Studio as a GitHub pull request (GitHub is canonical for code). Studio never pushes
  to `main` or deploys.
- Every activation carries a version, SHA, approver and rollback reference.

## 4. External development engines

| Engine       | Strength used                                                                          | Boundary                          |
| ------------ | -------------------------------------------------------------------------------------- | --------------------------------- |
| Figma        | Design system, interaction specs, view coverage, prototypes                            | Design source, not runtime        |
| Replit       | Dev environments, integration testing, previews                                        | Must satisfy the Gateway contract |
| Lovable      | Rapid application assembly, visual refinement (Tier 1a surfaces per ADR-2026-11-04-01) | No direct DB/R2/DO access         |
| v0           | React UI and component generation                                                      | Output enters via PR on `dev`     |
| Claude Code  | Repository inspection, implementation, ADRs, PRs                                       | Follows `AGENTS.md`               |
| Agentic Home | In-product orchestration and configuration                                             | Governed; no code merge or deploy |

Studio must not assume any provider exposes complete API/MCP functionality; integrations are discovered
through the Capability Registry like any other tool.

## 5. Authorization

- Studio actions require a builder grant from One Access (Development Environment or Base / Platform Owner
  profile per `docs/canon/ACCESS_AND_PROFILES.md`). Production tenant configuration changes require
  Governance approval.
- Platform/Studio privileges do not grant access to customer business records (`45-` rule 4). Preview-as-role
  uses synthetic or blank-first data unless the builder independently holds the grant.

## 6. Status

| Item                                                     | Status                                                   |
| -------------------------------------------------------- | -------------------------------------------------------- |
| Agentic Home route and test                              | Verified (`intelligence/twin/page.tsx`, `page.test.tsx`) |
| Routes listed in §2                                      | Verified (route files) — runtime Not Assessed            |
| Studio composition, registry inspection, preview-as-role | Missing (G-51)                                           |
| Governance of configuration activation                   | Partial (`configure` shows drafts and activation runs)   |
