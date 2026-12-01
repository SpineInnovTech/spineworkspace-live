# SpineWorkspace platform frontend estate

Authoritative program brief: the user-supplied **Frontend Estate** specification (2026-12-01). This folder tracks canonical-repo inventory, export mapping, gaps, defects, and progress reports for the six-application estate.

**Sources of truth (LOCKED)**

| Concern | Location |
|---|---|
| Backend & contract | `SpineInnovTech/spineworkspace-live`, branch `main` |
| Operation catalogue | `services/gateway/src/platform-contract.json` |
| Frontend pairing | `contracts/frontend-pairing/` |
| Make UI authoring | Figma Make project (not in this repo; parity via Figma MCP per §10.0) |

**Delivery rule (LOCKED):** Make does not push to GitHub. Each phase ends with a recorded Make version; a repo agent verifies `SOURCE-PARITY.md` / `EXPORT-MAP.md` and opens one PR per app into `spineworkspace-live`.

**Phase order:** P0 inventory → P1 Admin + Agentic Home → P2 **One Auth (Clerk-backed)** → P3 Platform → P4 Marketing → P5 Docs → P6 cross-app → P7 independent builds and Cloudflare previews.

**Identity (migration, not a wording change):** [ADR-2026-12-01-01](../canonical/adr/ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md) supersedes Neon-only sign-in ADRs. *One Auth* = product surface; **Clerk** = sole target identity store. Neon paths stay until cutover M6. Make **v6:** [`FIGMA-MAKE-v6-ONE-AUTH.md`](FIGMA-MAKE-v6-ONE-AUTH.md).