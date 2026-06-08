# IntegrateWise — Continuity Bridge & MCP Deployment Status

> **Date:** 2026-06-09 | **Authority:** Nirmal (Founder) | **Version:** 1.1
> **Status:** Canonical — current operational reference
> **Supersedes:** `MCP_SETUP_COMPLETE.md` (stale: 16 tools, Supabase auth, figma.\* namespace)
> **Companions:** `MCP_ADK_ROUTING_SPINE_MEMORY_ARCHITECTURE.md`, `docs/ARCHITECTURE_AND_DATA_FLOW.md`

---

## 1. Purpose

The single source of truth for **what is deployed, where, and how it is reached**
for the IW Continuity Bridge and its MCP interface. If a setup guide or onboarding
doc disagrees with this file, this file wins.

---

## 2. Current State

```
✅ IW Continuity Bridge          LIVE (Twin → continuity-tool-server → pipeline → Spine)
✅ MCP interface                 LIVE — 20 tools, zero figma.* (purged 2026-06-06)
✅ Gateway                       LIVE — gateway.dev.integratewise.ai
✅ Pipeline (sole Spine writer)  LIVE — pipeline.dev.integratewise.ai (SERVICE_SECRET)
✅ continuity worker             LIVE
✅ Twin (Open WebUI + Agent Zero + Grok-4.3 + x.ai voice) LIVE (Hostinger)
✅ Auth                          Cloudflare Access (Google + GitHub) + Gateway D1 JWT
```

---

## 3. Public Endpoints

```
gateway.dev.integratewise.ai     API gateway (JWT required on /v1/*)
pipeline.dev.integratewise.ai    Spine writer (internal, SERVICE_SECRET gated)
mcp.integratewise.ai             MCP interface for EXTERNAL agents (CF Access + Bearer)
twin.integratewise.ai            Twin surface (Open WebUI)
```

> The Twin does **not** use the public MCP endpoint. It reaches the same interface
> internally via `continuity-tool-server`. `mcp.integratewise.ai` is the external door.

---

## 4. The 20-Tool Surface (canonical)

Locked by decision **D-2026-06-06-008** (figma.\* purged; 20 tools live). Grouped by channel:

```
MEMORY MCP    memory.search_org · memory.read_org · memory.propose
              memory.read_conversational · memory.write_conversational
              memory.read_personal · memory.list_decisions
SESSION MCP   session.get_context · session.summarize · session.list_recent
TOOL MCP      spine.entity.get · spine.entity.search · spine.relationship.list
              signal.list · signal.get · proposal.create · proposal.status
              book.list · kb.search · playbook.handoff
```

> Canonical count: **20**. Anything else (16, 18) is drift. Keep in sync with
> `MCP_ADK_ROUTING_SPINE_MEMORY_ARCHITECTURE.md` §7.

---

## 5. Authentication Model

```
Identity:       Cloudflare Access SSO (Google + GitHub). No password.
Session:        Gateway validates CF Access JWT → resolves tenant from D1 →
                issues/propagates Gateway JWT (RS256, 24h).
Authorization:  Gateway policy layer (plan tier + tenant isolation via x-tenant-id).
External MCP:   CF Access service token (CF-Access-Client-Id / -Secret) + Bearer
                <MCP_CONNECTOR_API_KEY> + x-tenant-id. HMAC token exchange, 15-min TTL.
Internal:       Worker-to-worker via Service Bindings (cf-worker header trust).
Supabase:       NEVER an auth path. Fortress DATA record only.
```

> Migration complete (see `AUTH_MIGRATION_DESIGN.md`). Zero Supabase auth.
> **Key handling:** `MCP_CONNECTOR_API_KEY` lives in Cloudflare Secrets Store and
> `~/.iw/secrets.json` — referenced by name, never committed or echoed. Rotate via
> `wrangler secret put MCP_CONNECTOR_API_KEY`.

---

## 6. Continuity Bridge Composition

```
IW Continuity Bridge = MCP + Gateway + Spine + Normalizer + Memory + Governance

The Bridge is the product. MCP is one interface inside it.

Twin → continuity-tool-server → pipeline → Spine (D1 cache) + Memory (AI Search)
External agent → mcp.integratewise.ai → Gateway → ADK → Spine Cache

Four canonical tool servers (D-2026-06-06-002):
  1. continuity-tool-server   memory read/write (Pipeline D1)
  2. agentzero-tool-server    multi-step execution (internal Agent Zero)
  3. iw-gateway-tool-server   evidence, think, act, triage, govern (Gateway BFF)
  4. iw-mcp-bridge            full MCP catalog (mcp.integratewise.ai)
```

---

## 7. Deployment Topology

```
Cloudflare Workers (account connect-a1b):
  gateway, pipeline, intelligence, knowledge, connector, connector-sync,
  webhook-ingress, continuity, billing, tenants, workflow (BFF)
Storage:
  D1 integratewise-spine-cache (ed1f534a-df1e-4783-8a74-8d6d70d067ff)
  KV CACHE / SIGNAL_CACHE / METRICS · R2 (raw + spine-backup) · Vectorize / AI Search
Twin runtime:
  Open WebUI + Agent Zero + Grok-4.3 + x.ai voice — Hostinger (twin.integratewise.ai)
Tokens:
  Nango (all tool OAuth) · CF Secrets Store (infra) · CF Access (identity)
```

---

## 8. Known Gaps

```
• AI_SEARCH binding on pipeline — confirm full org-memory embed (paginate bulk reindex).
• Frontend VITE_API_BASE_URL = https://gateway.dev.integratewise.ai (real Spine, no seed).
• R2 spine-backup retention policy + reindex job owner/cron — pin before GA.
• MCP_CONNECTOR_API_KEY rotation — value was exposed in chat history; rotate.
```

---

## 9. Next Steps

```
1. Rotate MCP_CONNECTOR_API_KEY; update Open WebUI tool config with new value.
2. Complete Vectorize/AI Search embed of approved org memory (paginated).
3. Wire VITE_API_BASE_URL across frontend repos; verify /desk on live Spine.
4. Define R2 backup retention + pin reindex job owner/cron.
```

---

_The Bridge is the product. MCP is one interface inside it. Auth is Cloudflare.
The tool surface is 20. Supabase is fortress data only._
