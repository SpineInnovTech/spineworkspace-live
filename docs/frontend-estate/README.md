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

**Identity:** *One Auth* is the product name; **Clerk** is the live identity store (`auth.spineworkspace.com` / `clerk.spineworkspace.com`) — see `skills/spine-network/SKILL.md`.