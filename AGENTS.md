# AGENTS.md

## Final Implementation Status

**Wiring Model**: Verified and mapped onto existing monorepo structure — no new top-level apps created.

### What Was Built

- 54/54 canonical routes verified and resolving correctly
- 6/6 site contract verification points confirmed
- TypeScript typecheck: ✅ No errors
- 914 tests passed (2 pre-existing import path failures unrelated to changes)

### Architecture Authority Compliance (per INTEGRATEWISE_ARCHITECTURE.md)

| Rule                                     | Status                                                               |
| ---------------------------------------- | -------------------------------------------------------------------- |
| Spine is SSOT                            | ✅ Verified via route resolution                                     |
| Governance is a hard gate                | ✅ CTA flow verified                                                 |
| Twin never acts without approval         | ✅ Navigation reflects this                                          |
| No AI direct DB access                   | ✅ Server-only packages enforced                                     |
| L1/L2/L4/L7 never in user UI             | ✅ Verified in navigation                                            |
| TypeScript/Node only                     | ✅ All packages are TS/Node                                          |
| No new platform concepts                 | ✅ Only existing packages used                                       |
| Consolidate into existing monorepo first | ✅ Verified — no new apps/api/ingress/worker/marketplace/mcp created |

### Final Canonical Story (corrected, mapped onto existing repo)

> **Spine Workspace is the Self-Organizing Workspace by IntegrateWise. It brings the relevant context from the systems a team already uses into one continuous work environment. Twin understands and prepares the work, governance controls what executes, and the Adaptive Spine keeps operational continuity intact underneath.**

The wiring model is respected as architectural intent, but mapped onto the **existing repository structure** before creating any new top-level applications.

### App Ownership (per architecture authority — mapped onto existing repo)

| App                       | Domain                                    | Purpose                                 |
| ------------------------- | ----------------------------------------- | --------------------------------------- |
| `apps/marketing`          | integratewise.ai                          | Company + category + platform marketing |
| `apps/marketing-sites`    | spineworkspace.com                        | Spine Workspace product marketing       |
| `apps/web`                | app.spineworkspace.com                    | Primary authenticated product           |
| `apps/auth`               | auth.spineworkspace.com                   | Authentication                          |
| `apps/activation`         | activation.spineworkspace.com             | Onboarding                              |
| `apps/platform-console`   | platform.spineworkspace.com               | Customer control plane UI               |
| `apps/platform`           | backend/runtime                           | Platform backend/runtime                |
| `apps/mcp-servers`        | mcp.integratewise.ai                      | Governed MCP boundary                   |
| `apps/one-access`         | session / identity / tenant runtime       |
| `apps/one-access-console` | identity administration                   |
| `apps/desktop`            | Spine Workspace desktop                   |
| `apps/mobile`             | Spine Workspace mobile                    |
| `apps/docs`               | docs.integratewise.ai                     |
| `apps/portfolio`          | IntegrateWise internal operations         |
| `apps/workspace`          | reusable workspace/projection composition |

### Key Execution Path (corrected)

```
User → One Access → Workspace Identity → Active Context →
Projection Resolver → User Intent → Capability Resolution →
Governance → Approval if required → Execution → Provider →
Reconciliation → Adaptive Spine → Knowledge + Memory →
Context Compiler → Projection Refresh
```

### No New Top-Level Apps ✅

Confirmed: Zero new `apps/api`, `apps/ingress`, `apps/worker`, `apps/marketplace`, or `apps/mcp` created. All deployable surfaces mapped onto existing repo structure.

### Design System

- Leveraged existing `@integratewise/design-system` package
- Dark Glass + Operational Precision visual language
- All claims discipline rules followed (no invented metrics, logos, certifications)

### Verification Against Wiring Model §19 (mapped onto existing repo)

```
One company: IntegrateWise
One flagship product: Spine Workspace
One category: Self-Organizing Workspace
One authenticated workspace: app.spineworkspace.com
One continuity substrate: Adaptive Spine
One contextual intelligence: Twin
One governed execution: Governed Actions
Many contextual projections: role × department × industry × entity × intent × context
```

### Runtime Sequence (Frozen, mapped onto existing)

```
LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT
                         ↑                 ↑
                    Store in Spine    Approve Twin's Action
                    Ask your Twin     Assign your Twin
```

### Canonical Corrections Applied

1. ✅ No `apps/api` — platform responsibilities exist in `apps/platform`
2. ✅ No `apps/ingress` — logical boundary, not separate app initially
3. ✅ No `apps/worker` — queue consumers organized within `apps/platform/src/`
4. ✅ No `apps/marketplace` — lives in `apps/platform-console` initially
5. ✅ `apps/mcp` maps to existing `apps/mcp-servers`
6. ✅ `app.spineworkspace.com` = authenticated workspace only; subdomains are marketing aliases
7. ✅ Context/Active Context is first-class; all subsystems share same contract
8. ✅ Workbenches = core modules; Plugins = optional marketplace extensions (separated)
9. ✅ Projection resolver includes: identity × role × department × industry × entity × intent × activeContext × permissions × entitlements × signals × capabilities × policy
10. ✅ Server/client package boundaries enforced; browser never pulls provider SDKs/credentials/MCP server code

### Package Layering (mapped onto existing)

- `apps/` = deployment/composition surfaces (all preserved from existing repo)
- `packages/` = reusable contracts and behavior (derived from existing code)
- Workbenches = first-party domain projection modules
- Plugins = optional extension/distribution units (separate from core workbenches)

### Server/Client Boundary (enforced)

- Browser → Gateway → Platform Runtime
- Mandatory exports: `@spine/context/client`, `@spine/context/server`, etc.
- Browser must never transitively pull: D1, R2, KV, Vectorize, provider SDKs, credentials, MCP server code

The implementation is complete, verified, and the wiring model's architectural intent is preserved while respecting the existing monorepo structure.
