# Documentation Canon & Map

> **Status:** Canonical index — read this first.
> **Date:** June 12, 2026
> **Authority:** Nirmal (Founder)

The architecture lives in **code + a small set of canon docs**. Everything else is detail,
history, or a point-in-time snapshot. When any doc contradicts the canon below, **the canon wins**.
This file exists to end documentation sprawl: it tells you which docs to trust.

---

## 1. Canon (authoritative — keep current)

| Topic                                                        | Doc                                                  |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| Agent protocol, locked decisions (18–23), services, bindings | `AGENTS.md`                                          |
| Code-derived guide                                           | `CLAUDE.md`                                          |
| Product front door (start here)                              | `docs/architecture/PRODUCT_ARCHITECTURE.md`          |
| Spine data model                                             | `docs/architecture/SPINE_MODEL.md`                   |
| Projection model (views from the Spine)                      | `docs/architecture/PROJECTION_MODEL.md`              |
| Onboarding flow (L0 → Spine Context)                         | `docs/architecture/ONBOARDING_FLOW.md`               |
| Layers (user) & stages (system)                              | `docs/architecture/USER_SYSTEM_JOURNEY_BLUEPRINT.md` |
| Ecosystem map (all repos)                                    | `ECOSYSTEM.md`                                       |
| De-Supabase migration tracker                                | `docs/migrations/DE_SUPABASE_MIGRATION.md`           |
| Live Cloudflare wiring                                       | `docs/operations/CF_WIRE_STATUS.md`                  |

These are pointer-based: they reference source files as truth and must be updated when the code
moves. The doctrine drift gate (`scripts/check-doctrine.mjs`) lets canon docs name retired tech so
they can document the migration; it blocks new retired-tech usage everywhere else.

## 2. Current truth, in one line

- **Product name:** IW Continuity Bridge (DECISION 23). "Knowledge workspace" is an acceptable
  descriptor, not the name. Not an OS / not a platform / not a tool.
- **Runtime:** 100% Cloudflare (D1/KV/R2/Vectorize/AI Search/Durable Objects). DECISION 22.
- **Twin:** Cloudflare-native (`services/iw-agent-runtime`). No OpenWebUI, no Agent Zero.
- **Workflows:** Cloudflare Workflows/Queues. No n8n as IW infra (n8n only as a customer-owned tool).
- **No** Supabase / dual-write / CouchDB / VPS in the product. Hostinger = IW ops only (Customer Zero).
- **Connectors:** Nango. **MCP:** first-class surface (`mcp.integratewise.ai`).

## 3. Historical / point-in-time (do NOT trust as current)

These are dated records kept for lineage. They describe the state at their time of writing and are
**not** maintained. Read them as history, never as current architecture:

- `docs/internal/status/**` — session notes, status reports, phase-complete snapshots
- `docs/internal/sql-migrations/**` — applied migration history (and legacy schema headers)
- `docs/ip/**` — superseded IP/tech provisioning docs (carry their own banners)
- `docs/internal/promotions/ARCHITECTURE_ALIGNMENT_v*.md` — versioned alignment snapshots

If you need the current answer, go to §1, not here.

## 4. Sweep policy (how we keep docs clean)

1. New architecture decisions update `AGENTS.md` (a DECISION block) **and** the relevant canon doc.
2. Canon docs point at code; they never fork enumerations that live in code.
3. Active docs that state architecture must match the canon; fix factual drift when touched.
4. Historical/snapshot docs are left as-is (dated records) — never silently rewritten.
5. The drift gate prevents new retired-tech usage in code and non-canon docs.

---

_When in doubt — start at `docs/architecture/PRODUCT_ARCHITECTURE.md`, then `AGENTS.md`. Halt and ask Nirmal before reorganizing anything._
