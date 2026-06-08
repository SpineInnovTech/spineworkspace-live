# Promotion Package — Architecture Alignment v1.1

> **Status:** PENDING TRIAGE — not yet published. Submit through Triage Bot before
> applying to `integratewise-docs`. Do NOT hand-edit `integratewise-docs/` directly
> (governed projection — AGENTS.md Hard Rule 1).
> **Date:** 2026-06-09 | **Authority:** Nirmal (Founder)
> **Source of truth:** `integratewise-live/docs/ARCHITECTURE_INDEX.md`

---

## Why

Architecture facts drifted across `integratewise-docs` and internal docs. This
package freezes the canonical v1.1 facts and lists every change required so the
public/governed docs match the source repo.

## Changes to apply (governed docs)

```
1. TOOL COUNT
   16 / 18  →  20   (figma.* purged 2026-06-06; D-2026-06-06-008)

2. AUTH MODEL
   Supabase Auth (PKCE/JWT)  →  Cloudflare Access (Google + GitHub) + Gateway D1 JWT
   Supabase is fortress DATA record only — never an auth path.

3. DATA TIER
   Supabase is NOT provisioned at signup. Initial users are D1-edge only.
   Supabase fortress is ALLOTTED based on usage, not chosen at signup.

4. BRIDGE FRAMING
   "MCP" as the product  →  Continuity Bridge is the product; MCP is one interface inside it.

5. TWIN ACCESS PATH
   "Twin reads via MCP"  →  Twin reads via Continuity Bridge (continuity-tool-server → pipeline).
   mcp.integratewise.ai is the EXTERNAL door (Claude, ChatGPT, 3rd-party agents).

6. GATEWAY RESPONSIBILITY
   "context assembly"  →  request-context assembly (auth + tenant + policy envelope).
   Data context is Spine Cache; not the Gateway.

7. ADK CLARIFICATION
   Stateless · Zero I/O · capability resolution only · no tenant/data access before Gateway auth.

8. SPINE ABSTRACTION (operating model)
   Tools push to Spine once; agents read from Spine forever; agents never read tools directly.
   Unconnected app → authorize THROUGH IntegrateWise → data lands in Spine → agent reads Spine.
   Never agent → direct tool.
```

## Target files in integratewise-docs (audit list)

```
docs/internal/gtm/positioning-framework.md      (tool count, multi-AI via MCP wording)
docs/internal/operations/sync-spec.md           (Signup → Supabase Auth → ... )
docs/internal/operations/api-reference.md        (Authorization: Bearer <supabase_jwt>)
docs/internal/architecture/data-access-patterns.md (Supabase Auth PKCE/JWT, reads via RLS)
docs/internal/product/spinevault-spec.md          (verify auth/bridge framing)
+ any doc matching the Drift Watchlist in ARCHITECTURE_INDEX.md
```

## Acceptance criteria

```
□ No "Supabase Auth" / "supabase_jwt" as an auth mechanism in governed docs.
□ No "16 tools" / "18 tools" — all read 20.
□ Twin access described as Continuity Bridge, MCP as external door.
□ Manifest entry added/updated in IntegrateWise_Document_Manifest.md.
□ Promoted via Triage Bot (governance_state: approved) before publish.
```

---

_Submit this package to Triage. On approval, apply the changes above to the
governed docs and update the Document Manifest. Until then, integratewise-docs
remains untouched._
