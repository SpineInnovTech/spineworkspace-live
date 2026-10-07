# Platform URL bindings P2 — plan and acceptance

**Date:** 2026-10-07
**Depends on:** P1 merged (`feat(config): enforce platform URL SSOT…`)
**Trace:** SPINE-OPS · SPINE-DOC

## Goal

Reach **9.5+** configuration architecture quality by eliminating remaining configuration islands and aligning the delivery control plane with the compiler contract.

## Workstreams

### P2-A — `infrastructure/config/*` fabric migration

| Path | Role today | Target |
| --- | --- | --- |
| `infrastructure/config/spine-network/manifest.yaml` | Network manifest | Migrate into `config/` fabric or mark **non-governed** with inventory row |
| `infrastructure/config/models.yaml` | Model routing hints | Same |
| `infrastructure/config/mcp/tools-registry.yaml` | MCP tools | Align with `config/capabilities/` or deprecate duplicate |
| `infrastructure/config/connectors/catalog.yaml` | Connectors | Align with `config/capabilities/` |
| `infrastructure/config/adk/manifest.yaml` | ADK manifest | Classify or migrate |

**Acceptance**

- Single governed surface for URL/host bindings (already P1).
- No undocumented second YAML tree for deployment URLs.
- `pnpm run fabric:check` includes inventory or gate for `infrastructure/config` drift (new script or extend existing).
- Evidence artifact with file-by-file disposition (migrated / deprecated / exempt).

**Status:** In progress — inventory + gate landed on `feat/url-p2-a-infrastructure-config-fabric`; migration not started

### P2-B — Production strict compiled bindings

**Mechanism:** `SPINE_URL_BINDINGS_STRICT=1` at deploy → `compiledUrlBinding()` throws if `toDeploymentEnvVars()` keys are missing.

**Acceptance**

- Cloudflare Pages/Workers prod deploy sets `SPINE_URL_BINDINGS_STRICT=1` for marketing + platform.
- Local dev and vitest remain permissive (fallbacks allowed).
- Documented in `docs/canon/PLATFORM-URL-BINDINGS.md`.

**Status:** In progress (helper + consumers landed; deploy wiring pending)

### P2-C — GitHub / Vercel / Netlify control plane

**Acceptance (ops, outside repo)**

- Remove required Vercel project checks on `dev` / feature PRs.
- Revoke or disable Netlify GitHub App for this repo.
- Branch protection requires CircleCI `gate` (and agreed release workflows only).

**Status:** Blocked on org admin

## Proof targets (when P2 closes)

```text
pnpm run fabric:check — PASS (includes new infra/config gate if added)
pnpm --filter @spineworkspace/config test — includes runtime-url-binding
deploy preview with SPINE_URL_BINDINGS_STRICT=1 — boot succeeds with injected vars
```
