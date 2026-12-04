# ADR-2026-11-27-02: Unified MCP Registry, Capability Runtime & 13-Domain Remix Architecture

**Status:** Accepted  
**Date:** 2026-11-27  
**Supersedes / Extends:** Endpoint-per-component wiring between Platform UI, external Domain Workbenches (`account-success`), and Gateway REST/MCP routes (extends `ADR-2026-11-27-01` Neon Auth & `app.tenant_id` foundation).

---

## Context

1. **Adaptive Spine Starts Uniform, Adapts on Propagation.** Every newly created user or organization starts with the identical **Base Spine Schema v1** (`packages/spine-schema/src/adaptive-schema-manager.ts`, `services/schema-ai/src/schema-versions.ts`), and then adapts dynamically as data propagates from connectors, webhooks, and domain writes while preserving invariant base fields and `app.tenant_id` RLS isolation (`115_spine_tenant_context.sql`).
2. **Two Execution Profiles Must Stay Separate.** Profile 1 (**Dev**) covers internal engineering MCPs (`dev-mcp`, GitHub, Cloudflare, Neon, Infisical), while Profile 2 (**Runtime**) covers customer connectors, MCP Pool, marketplace catalogs, and AI host connectors.
3. **One Domain = Human Workbench + Platform.** Platform surfaces live in `SpineInnovTech/spineworkspace-live` (aligning Figma / `Platform-ui-wireframe` modules with `apps/platform`, `apps/agentic-home`, `apps/admin`, `apps/marketing`, `apps/docs`), while domain human workbenches scale to 13 standalone domain repositories seeded from `NirmalPrinceJ/account-success` (Account Success & TAM) and the Business Intelligence workbench template.
4. **Hardcoding REST/MCP Endpoints Fails at 13 Domains.** Wiring every Figma component or workbench route directly to individual REST or MCP URLs duplicates auth, permissions, schema awareness, and error handling across 13 workbenches.

---

## Decisions

1. **Adopt the Unified MCP Registry (`packages/capability/src/unified-mcp-registry.ts`) as the Central Capability Discovery & Resolution Layer.**
   - Represents 12 registry categories (`tool`, `resource`, `prompt`, `connector`, `host_connector`, `internal_service`, `skill`, `workflow`, `schema`, `projection`, `capability`, `policy`).
   - Enforces strict isolation between `profile: "dev"` (Profile 1) and `profile: "runtime"` (Profile 2).
   - Filters discoverable capabilities dynamically using the tenant's active **Adaptive Spine** entity types and role permissions.
2. **Standardize UI-to-Backend Calls on `spine.invoke(capabilityId, input)` via `@spineworkspace/sdk`.**
   - `packages/sdk/src/governed/registry.ts` exposes `spine.registry.discover()` and `spine.invoke(capabilityId, input)` on `SpineWorkspace`, resolving registered capability IDs over published `platform-contract.json` Gateway routes (`check-platform-contract.mjs` compliant).
   - `apps/platform` (`lib/capability-registry/platform-capability-client.ts`) and `NirmalPrinceJ/account-success` (`src/lib/gateway/capability-registry.ts`, `projection.functions.ts`) resolve platform and workbench actions through capability IDs rather than hardcoded endpoint URLs per component.
3. **Retain Strict Repo & Authority Boundaries When Adopting `Platform-ui-wireframe`.**
   - Platform UI modules map to `apps/platform`, `apps/agentic-home`, `apps/admin`, `apps/marketing`, and `apps/docs`.
   - `Platform-ui-wireframe`'s Payload CMS collections, local `/api/v1/{auth,marketplace,workbench,studio}` handlers, and synthetic sample fixtures (`sample-spine.ts`, `test-identities.ts`, `cs-full-bench-snapshot.ts`) are **never** ported.
4. **Declare `remixBlueprint` Metadata on All 13 Domain Apps (`packages/workbench-config/src/domain-apps.ts`).**
   - Each of the 13 ontology domains pairs a standalone Domain Human Workbench template (`account-success-tam` or `business-intelligence`) with shared Platform capabilities resolved through the same capability SDK and One Auth session (`ADR-2026-11-27-01`).

---

## Consequences

- **Positive:** Adding or remixing any of the remaining 12 domain workbenches requires swapping domain projection IDs, entity filters, and template views — not re-wiring Gateway endpoints, MCP server URLs, or connector UIs.
- **Guardrail:** Domain human workbench consumers (such as `NirmalPrinceJ/account-success`) must maintain their `verify:sync` / `verify:consumer` boundary checks (`FORBIDDEN_TRACKED_PATTERNS`) and resolve capabilities through gateway server functions rather than importing private workspace internals.
- **Prerequisite for Full Live Prod Parity:** `schema-ai` must still be deployed and bound to `services/gateway [env.prod]`, and `114`/`115` + non-owner RLS role applied to Neon production (tracked in `docs/operations/backend-readiness-report-2026-11-27.md`).
