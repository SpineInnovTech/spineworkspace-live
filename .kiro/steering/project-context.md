---
inclusion: auto
---

# IntegrateWise — Project Context (Kiro Steering)

## Architecture (Final — May 2026)

```
┌─────────────────────────────────────────────────────────────────┐
│  SURFACES (What users see)                                      │
│  ├── OpenWebUI = Twin's Workplace (primary)                     │
│  │   └─ Complete runtime: chat, memory, skills, automation      │
│  ├── L1 Workbench = Combined View (12 domain workbenches)       │
│  │   └─ Account Success, BizOps, Product, Marketing, etc.       │
│  ├── L2 Cognitive Drawer = 8 surfaces, 15+ panels               │
│  │   └─ Spine, Context, Knowledge, Entity 360, Think, Act...    │
│  └── StackEdit ←→ CouchDB (local operating surface)             │
├─────────────────────────────────────────────────────────────────┤
│  KNOWLEDGE (Canonical source)                                   │
│  ├── BookStack (self-hosted, primary) OR                        │
│  ├── Notion OR Coda OR BrandDocumentation Folder                │
│  └── Doctrine, SOPs, strategies, company OS                     │
├─────────────────────────────────────────────────────────────────┤
│  CONTINUITY (Memory layer)                                      │
│  ├── CouchDB (local Mac + VPS)                                  │
│  │   └─ 1,236 sessions ingested, 1,384 triage pending           │
│  ├── Continuity Service (CF Worker)                             │
│  └── Topic Consolidation Engine (Stage 2 synthesis)             │
├─────────────────────────────────────────────────────────────────┤
│  EXECUTION (Background, invisible)                              │
│  ├── Twin (OpenWebUI) reasons → proposes                        │
│  ├── Governance (HITL gate) approves                            │
│  ├── Claw (OpenClaw/user's agent) receives action               │
│  └── n8n (background only) executes workflows                   │
├─────────────────────────────────────────────────────────────────┤
│  BACKEND SERVICES (CF Workers, TypeScript only)                 │
│  ├── Gateway, Spine, Knowledge, Cognitive Brain                 │
│  ├── Continuity (Hono, CouchDB)                                 │
│  └── Zero Python in production                                  │
└─────────────────────────────────────────────────────────────────┘
```

## Key Principles

1. **IntegrateWise = Continuity Overlay, Not Replacement**
   - User brings own systems (Notion, HubSpot, etc.)
   - We read → combine in Spine → project unified view
   - Bidirectional sync writes back

2. **OpenWebUI IS the Twin's Workplace**
   - Not "a chat interface" — the complete runtime
   - Memory, skills, automation, agents, model switching
   - Self-hosted on VPS

3. **n8n is INVISIBLE**
   - Background execution only
   - Workflow config happens in OpenWebUI skills/automation
   - Users never see n8n canvas or logs

4. **Self-Hosted VPS Stack**
   - OpenWebUI, n8n, CouchDB, LiteLLM, BookStack, Traefik
   - ~$10-20/mo vs $500-2000/mo SaaS
   - srv1664224.hstgr.cloud (Hostinger)

5. **Zero Python**
   - TypeScript / CF Workers only
   - No Python in production repos

## Constitutional Laws

- **Law I:** Operational Separation (bounded jurisdictions)
- **Law II:** Session Law (sessions = operational containers)
- **Law III:** Signal → Governance → Truth (no AI mutates truth directly)
- **Law IV:** D1 Buffer Law (continuity ≠ canonical truth)
- **Law V:** Hard Walls (email/external post/canonical mutation/deploy require HITL)

## Current State (May 19, 2026)

### Completed
- L1 Workbench: 12 domain workbenches (129 files)
- L2 Cognitive Drawer: 8 surfaces, 15+ panels
- Continuity Service: Hono CF Worker, 10 endpoints
- CouchDB Ingestion: 1,236 sessions → local CouchDB
- Typecheck: 34/34 packages passing
- Topic Consolidation Engine: binary tree + graph lineage

### Blocked / Needs Action
- **Triage Pipeline:** 1,384 records ALL pending — synthesis NEVER RUN
- **CouchDB Auth:** Admin locked, VPS unreachable from local
- **Wrangler Deploy:** OAuth expired May 12
- **Governance Tables:** Never created in Supabase
- **MCP Servers:** n8n 401, integratewise + cloudflare failing
- **CF API Token:** Broken — /zones and /accounts return empty
- **Uncommitted:** 12 files (PersonalShell, WorkShell, Workbench, OrgView)

### Tech Stack
- Frontend: React 19, TypeScript, Tailwind, shadcn/ui
- Backend: Cloudflare Workers (Hono), TypeScript
- Database: CouchDB (local + VPS), Supabase (governance tables)
- AI: OpenWebUI + LiteLLM proxy (multi-model)
- Workflow: n8n (background only, invisible)
- Proxy: Traefik (VPS)

## Layer Definitions

- **L0** = `activation/` — Onboarding only
- **L1** = `l1/` — Workspace shell + 12 domain workbenches
- **L2** = `l2/` — Cognitive drawer + ai-chat (Twin)
- **L3** = Backend services (Gateway, Spine, Knowledge, etc.)

## Active Branch

`feat/continuity-convergence` on `integratewise-live`

## Doctrine Files (Canonical)

- `SKILL.md` — Central doctrine (NEEDS UPDATE: Hermes→Claw, n8n contradiction)
- `SURFACES.md` — User-brings-own-systems model
- `EXECUTION.md` — Twin→Governance→Claw→n8n flow
- `TWIN_SURFACE.md` — OpenWebUI as complete runtime
- `ARCHITECTURE.md` — System architecture (NEEDS UPDATE: n8n contradiction)
