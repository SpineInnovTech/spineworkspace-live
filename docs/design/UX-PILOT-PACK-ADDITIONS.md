# UX Pilot pack — additions: missing surfaces and the Agentic Home consolidation

Date: 2026-12-02
Base: the 42-screen "Combined Master Edition" pack. This file is the delta, in the same paste-one-screen-per-prompt style.
Status: design delta. No screen generated.

---

## A. Reconciliation with the measured estate

The pack's numbers mostly match this repository — worth saying, because it means the pack was built from real data:

| Pack figure | Measured | Verdict |
| --- | --- | --- |
| Connector Marketplace "191 Apps" | 191 curated connectors | matches |
| "MCP 15" third-party servers | 15 curated MCP servers | matches |
| "29 governed public semantic tools" | 29 | matches |
| "Domain Packs 13" | 13 domain workbenches | matches |
| "381 items" marketplace sync | 381 Claude plugins | matches |
| "Internal Packages 157" | 69 packages in the monorepo | **differs** — the pack counts marketplace internal listings, not repository packages. Name the basis in the UI. |
| Operator sidebar 15 groups vs KPI "14 total" | 14 groups in `apps/admin` monitor nav | fix to 14 in both places |

## B. Missing screens (add 14, numbered 43–56)

The pack covers entry, marketplaces, integration, context/memory, agentic home, governance, developers, org admin and a
single operator console. Missing entirely: **service management, deployment/release, the platform's own analytics, the
application registry, secrets health, incidents and change, data operations, a unified inbox, global search, feature
flags, support access, and a compliance/evidence centre.**

### 43. Service Management — Registry
`PLATFORM — Infrastructure — Services`. Table of **44 declared services**: service, owner, runtime, environments, worker,
declared state, observed state (or `not observed`), drift. Filter by environment, category, verification. Row → 44.

### 44. Service Management — Detail
Fifteen tabs: Overview · Health · Deployments · APIs · Dependencies · Bindings · Configuration · Queues · Storage ·
Logs · Metrics · Traces · Incidents · Audit · Operations. Shows service name, repo path, runtime, hostname, artifact,
commit, upstream/downstream, queue and database dependencies, health checks and operational evidence. Production actions
are approval-gated and audited.

### 45. Deployment & Release Console
Environment × version matrix (Sandbox · Staging · Production), build candidates with commit SHA and artifact digest,
promotion path, rollback availability, release evidence bundle, and the drift ledger (live-unmanaged workers, missing
`env.test` workers, DNS cutover gaps). This is the console the operator currently does by hand.

### 46. Application Registry
Every client of the Platform: Platform shell, Human Workbench, the thirteen domain Workbenches, customer-built UIs, BI
connections and MCP hosts. Columns: application, repo, host, version, session purpose, entitlement, last seen, state
(registered → configured → built → deployed → domain-bound → runtime-verified). Makes "who consumes this platform" a
screen instead of a spreadsheet.

### 47. Platform Analytics — the overall dashboard (visitors, usage, value)
The pack's Overview is operational. This is the business dashboard: **visitors → sign-ups → activated tenants → active
workspaces**, WAU/MAU by module, connectors and MCP servers adopted, governed executions completed, living-KB pages
served, tokens and cost, with cohort trend and activation funnel. Every number carries its source and observation window;
sample data is labelled.

### 48. Tenant Usage & Metering Detail
Per-tenant consumption: connectors synced, context bundles served, executions, tokens, storage; quota bars with hard-limit
alerts and overage projection. The organisation sees its own; the operator sees the estate.

### 49. Secrets & Bindings Health
Names, scopes, environments, last rotation, and **missing** bindings — never values. Surfaces the class of defect we hit
this week (a Worker that reads `CLOUDFLARE_API_TOKEN` with no binding) before it becomes an incident.

### 50. Incidents & Change Management
Incident detail with timeline, blast radius on the dependency map, affected tenants, correlation trace jump; plus
maintenance windows and a change calendar. The pack has an incident *queue* inside the operator page, not the lifecycle.

### 51. Data Operations
Backups and restore drills, retention and legal hold, residency map per tenant, deletion requests with progress and a
receipt. Answers "can we prove deletion and restore" — currently unanswerable in the UI.

### 52. Unified Inbox
Approvals, incidents, entitlement changes, mentions and system notices in one place, each with its own state. Today
approvals live behind a badge and everything else is invisible.

### 53. Global Search Results
The `Cmd+K` palette needs a results page: entities, screens, connectors, correlation IDs, tenants — grouped, scoped, with
permission-aware emptiness.

### 54. Feature Flags & Experiments
Flags with targeting (platform · tenant · workspace · user), kill switches, rollout %, and an audit of who flipped what.

### 55. Support Access & Impersonation (operator)
Time-bound support grants: metadata-only by default, content access needs a ticket justification and a TTL, every use
audited, visible to the tenant. The pack mentions the grant in passing; it needs its own console.

### 56. Compliance & Evidence Centre
Evidence bundles (access, execution, reconciliation, deletion), retention locks, export formats, and an index of what
proof exists for which control.

## C. Agentic Home — Open WebUI depth, consolidated

The pack's Agentic Home (screens 21–26) has chat, agents, models, playground and prompts. Open WebUI's working console has
more, and today those pieces are scattered across Memory, Files, MCP, Capability Fabric and Configuration. Bring them
inside; keep the platform-wide **administrative** surfaces out.

### New Agentic Home sidebar (260px)

| Group | Items |
| --- | --- |
| **Work** | New Work Session · Chats · Folders · Pinned Work |
| **Build** | Agents · Prompts & Slash Commands · Tools & MCP · Skills · **Functions & Pipelines** (new) |
| **Knowledge** | Living Knowledge mounts · Files & Media (read view) · Memory (Personal · Agentic) · Context Bundles |
| **Models** | Models & Routing · Playground · Evaluations |
| **Workspace** | **Artifacts & Canvas** (new) · Shared Sessions |
| **Settings** | Preferences · Memory capture consent · Tool permissions · Host sessions |

### Moves into Agentic Home (from elsewhere)

Models & Routing (23) · Playground & Evaluations (24) · Prompts & Tools (25) · Conversations (26) · Agents & Live Runs
(22) · the read-only halves of Living Knowledge (14), Files (18), Memory planes (15), Capability pool view (13) and
Connected AI Hosts (8, this user's sessions only).

### Stays out (platform-wide, not per-user)

Connector Marketplace · Integration Manager · Activation Manager · Configuration Manager · Book of Records (canonical
ledger) · Governance queue · Operator Console.

### Three new Agentic screens

**57. Agentic Home — Artifacts & Canvas.** Split workspace: conversation left, artifact right (document, table, chart,
canvas), versionable, exportable, with "save to Living Knowledge" going through Triage. Open WebUI's artifacts, with the
governance rule attached.

**58. Agentic Home — Functions & Pipelines.** Author and test a tool or an automation step: input schema, bound MCP tool
or capability, sandbox run with no writes, promotion to a governed workflow requiring approval. Replaces the current split
between Prompt tools and Configuration.

**59. Agentic Home — Settings.** Per-user: default model and router, temperature and reasoning effort, memory capture
consent, tool permissions per host, connected host sessions with revoke, and what this user's Twin may read.

## D. Master-context deltas to paste with the pack

1. **Left nav** gains `GOVERN & OBSERVE → Service Management · Deployment & Release · Incidents & Change · Secrets & Bindings · Data Operations`,
   and `ORGANIZATION ADMIN → Usage & Metering` moves next to Billing.
2. **Top bar** gains a unified **Inbox** icon (approvals + incidents + system) beside notifications.
3. **Status bar** adds `OBSERVED 4M AGO` and the verification level (declared / observed / executed) for the screen in view.
4. **Rule 9:** every metric card names its window and source; a number with no observation shows `not observed`.
5. **Rule 10:** the Application Registry is the single list of clients; a client that is not registered does not appear in
   the switcher.

**Screen count after this delta: 42 + 14 + 3 = 59.** Batches: add Batch 6 (43–51 operational) and Batch 7 (52–59 inbox,
search, flags, support, compliance, agentic workspace).
