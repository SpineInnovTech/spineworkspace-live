# SpineWorkspace Ecosystem Map

> Version: 1.4.0 | Date: 2026-09-03 | Authority: Nirmal (Founder)
> This file exists in every repo. Any agent reading it immediately knows the full ecosystem.

---

## STOP — READ THIS IF YOU ARE IN ANY SPINEWORKSPACE REPO

You are inside one node of a connected ecosystem. This file tells you what the other repos are, what they do, and how they relate to this one. **Do not treat this repo as isolated.**

---

## The Four-Plane Infrastructure (founder ruling 2026-09-03)

```text
1. EDGE PLANE           CLOUDFLARE
   DNS · WAF · CDN · Workers · R2 · Pipelines · Realtime · AI Gateway
   · Vectorize · AI Search · Workers AI · Browser Run

2. SPINE PLANE          DIGITALOCEAN
   PostgreSQL (canonical) · Spine services · Valkey · MCP servers
   · background workers · Docker

3. AGENT PLANE          DIGITALOCEAN
   AI SDK Agent Runtime · long-running workflows · internal admin
   · heavy background processing

4. AI / RETRIEVAL PLANE CLOUDFLARE
   Vectorize · AI Search · Workers AI · AI Gateway · R2
```

**The principle:** _Cloudflare handles the edge and AI infrastructure.
DigitalOcean handles durable application infrastructure. Spine owns
truth. AI SDK owns agent execution._ The infrastructure can change
without changing the product ontology.

| Capability                     | Primary                             |
| ------------------------------ | ----------------------------------- |
| DNS                            | Cloudflare                          |
| WAF / CDN                      | Cloudflare                          |
| Edge API                       | Cloudflare Workers                  |
| Event ingestion                | Cloudflare Pipelines                |
| Global object storage          | Cloudflare R2                       |
| AI Gateway                     | Cloudflare                          |
| Vector retrieval               | Cloudflare Vectorize                |
| AI Search                      | Cloudflare                          |
| Browser automation             | Cloudflare                          |
| Lightweight inference          | Cloudflare Workers AI               |
| **Canonical relational Spine** | **PostgreSQL** (Neon dev / DO prod) |
| **Redis-compatible cache**     | **DigitalOcean Valkey**             |
| **AI SDK Agent Runtime**       | **DigitalOcean**                    |
| MCP servers                    | DigitalOcean                        |
| Long-running workers           | DigitalOcean                        |
| Docker workloads               | DigitalOcean                        |
| Backups / snapshots            | DigitalOcean + independent backup   |
| Agent Memory (provider)        | Cloudflare Agent Memory (optional)  |
| Business truth                 | **Spine PostgreSQL**                |

Do **not** expose PostgreSQL, Valkey, or internal agent services directly
to the Internet. Cloudflare is the public front door.

---

## The Canonical Authority Chain

```text
GOAL.md                                          ← standing intent
docs/canonical/FOUNDER-CANON-2026-08-31.md       ← authority
docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md
docs/canonical/adr/                              ← ADRs
```

Precedence: Founder Canon > canon statement > ADRs > companions/evidence > this map.
**⚠** Broken pointer flag: `/Users/nirmal/Github/SpineWorkspace - Memory/AGENTS.md`
does not exist (memory repo is `iw-evolutional-memory`). Restore or deprecate.

**Frozen invariants:** route binding, Twin never writes, ack ≠ done,
degraded ≠ empty, lenses never authority, TypeScript law, plus
ADR-2026-09-03-04: storage = PostgreSQL (not D1), Agent Runtime = AI
SDK on DO (not Cloudflare Agents SDK).

---

## Repo Registry

| Repo                                      | Role                                                                                                                                                                                        | Stack                                       | Status            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------------- |
| `spineworkspace-live`                      | **Backend engine + architecture authority** — 25 Cloudflare Workers (D1→PostgreSQL migration pending). AI SDK Agent Runtime deploys to DigitalOcean. 86-test CZ gate; route-binding frozen. | TypeScript, Cloudflare Workers → PG, AI SDK | PRODUCTION        |
| `Business Intelligence`                   | **BI Hub frontend** — TanStack Start.                                                                                                                                                       | TypeScript                                  | ACTIVE            |
| `Account Success & TAM`                   | **Account Success frontend** — TanStack Start.                                                                                                                                              | TypeScript                                  | ACTIVE            |
| `iw-evolutional-memory`                   | Org memory content repo — not architecture authority.                                                                                                                                       | Markdown, JSON                              | CANONICAL-CONTENT |
| `spineworkspace-ops`                       | **Ops platform** — Vue 3 dashboard + 3 CF Workers + VPS ops stack; **agent runtime deploys to DigitalOcean**.                                                                               | TypeScript, Vue 3, DO                       | ACTIVE            |
| `spineworkspace-docs`                      | Public documentation                                                                                                                                                                        | TypeScript                                  | PLANNED           |
| `org-mem.bookofprojects-spineworkspace`    | Book of Projects front door                                                                                                                                                                 | React, TypeScript                           | ACTIVE            |
| `spineworkspace-business-intelligence-hub` | Deprecated — superseded by `Business Intelligence`.                                                                                                                                         | —                                           | DEPRECATED        |

**Ownership boundary (founder direction, 2026-10-10):** this repo
(`spineworkspace-live`) owns the memory planes — operational memory, the
operational database, agent memory — plus host adapters (ChatGPT/Claude/
Perplexity ADKs) and everything internally manageable. The platform
repository owns core concepts and the remaining applications.
Synchronisation happens when operational memory transitions to canonical —
both repos consume the same promoted record.

---

## Architecture in One View

```
Internet
  → Cloudflare DNS → WAF → CDN → Rate limit → Edge routing
  → Cloudflare Worker (private API)
  → DigitalOcean VPC
     ├─ Spine API · Spine services (PostgreSQL)
     ├─ AI SDK Agent Runtime (Twin + specialists)
     ├─ MCP servers
     └─ background workers · Docker
```

```
SPINEWORKSPACE
  ├── SPINE FABRIC    (canonical business truth · PostgreSQL)
  ├── MEMORY FABRIC   (contextual memory · provider-based)
  ├── WORKBENCH       (Human + Twin surfaces)
  └── AGENTIC HOME   (AI SDK agents · OODA episodes · context packages)
```

```
  MEMORY FABRIC
   ├─ Contextual · Semantic · Episodic · Temporal · Graph · Working
   ├─ Cloudflare Agent Memory (optional native provider)
   ├─ Zep · Mem0 · Graphiti · Letta (specialized providers)
   └─ NativeSpine adapter (L5–L8 governed)
```

```
  AI / RETRIEVAL PLANE (Cloudflare)
   AI Gateway · Vectorize · Workers AI · R2 · AI Search
```

---

## Write Law

```
EVERY TOOL reads from Shared Memory.
NOTHING writes to Shared Memory directly.
ALL writes go to the Triage Bot.
The Triage Bot is the ONLY writer to Shared Memory.
```

Write-class clarification: Triage writes the working/staging plane (L1–L3).
Canonical truth (L7–L8) is written only by the governed pipeline writers in
`spineworkspace-live` after verification and reconciliation. Different
planes, different authorities.

---

## Language Law

TypeScript everywhere. No Python. No exceptions.
Cloudflare Workers · TanStack Start · Vue 3 · Bun · Vite · AI SDK.
Known violation: `hermes-runner/main.py` — must be rewritten as TypeScript.

---

## Recent Architecture Updates (2026-09-03)

- **Cloudflare + DigitalOcean hybrid** (ADR-2026-09-03-04): four-plane split
- **AI SDK Agents, not Cloudflare Agents SDK**: agent runtime on DigitalOcean
- **PostgreSQL canonical** (replacing D1-as-truth): Neon dev, DO Managed Postgres prod
- **Memory Fabric** with business-context-in-memory design (ADR-2026-09-03-03)
- **D1 → PostgreSQL migration**: 25 D1-bound services in `spineworkspace-live`
- **Memory provider abstraction**: Mem0 · Zep · Graphiti · Letta · NativeSpine

---

## This File

This file is propagated to every repo (currently: `spineworkspace-ops`, `spineworkspace-live`).
If you update it in one repo, propagate to all. Do not diverge it.
Subordinate to the Canonical Authority Chain above.
