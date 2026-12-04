# UX Pilot — FINAL master prompt and screen index

One file to rule the project. **Part 1 is pasted once into Project Context.** Part 2 is the screen index: paste one row's
prompt at a time. Part 3 says where the detailed prompts live. Nothing here is generated; it is the brief.

Source of truth for every number below: this repository and the live Cloudflare account, read 2026-12-02.

---

# PART 1 — MASTER CONTEXT (paste once)

## 1. What is being designed

The **Spine Intelligence Platform** and its client applications. The Platform is the product; every UI is a client of it.

- **Platform** — one shell, one session, modules as routes: Platform Console · Hosts & Integrations · Configuration
  Manager · MCP & Capabilities · Context & Memory · Spine Fabric · Agentic Home · Governance & Execution ·
  Infrastructure (Service Management, Estate, Deployment) · Observability · Marketplace · Developers · Organization
  Admin · Operator Console (internal, separate theme).
- **Agentic Home** — the working console inside the Platform (Open WebUI depth): sessions, agents, models, prompts,
  tools, knowledge mounts, memory, playground, evaluations, artifacts, functions.
- **Human Workbench** — a separate application, its own repo and release. Never drawn inside the Platform shell.
- **Compositions**: Platform alone (headless + console, no workbench surface) · Platform + Workbench (two destinations,
  entitlement-driven switcher) · Workbench with a Platform · **custom UI** built by a customer against the same
  contracts.

Product promise: **"Context you own. AI you rent. Approval in between."**

## 2. Visual system (locked to the approved frames)

- Customer Platform and Agentic Home: `#F8FAFC` canvas, `#FFFFFF` cards, 1px `#E2E8F0` borders, 10–12px radii,
  primary `#4F46E5` indigo-violet, `#0F172A` midnight navy for auth panels and policy/residency bars.
- Operator Console: dark-compact — `#080E2B` canvas, `#0F1838` cards, `#1E293B` borders, `#38BDF8` sky, `#F59E0B`
  amber, `#FB7185` rose, monospace density. Staff must never confuse it with a customer surface.
- Type: Inter (400/500/600/700); **JetBrains Mono** for IDs, versions, planHash, checksums, latency, scopes, MCP
  endpoints, routes.
- Icons: 1.5px linear outline (Lucide). Zero emoji.
- Status pills, used only when meaningful: verified/healthy/synced green `#059669`/`#ECFDF5` · partial/pending/review
  amber `#D97706`/`#FFFBEB` · contract-required/info indigo `#4F46E5`/`#EEF2FF` · unavailable/denied/drifted rose
  `#E11D48`/`#FFF1F2` · not-configured/empty slate `#64748B`/`#F1F5F9`.

## 3. Global shell (every customer screen, 1440px)

- **Top bar 48px**: Spine InnovTech mark · surface tabs **Platform · Agentic Home · Admin Console** (Admin with a
  distinct dark icon, operator-only) · `Org > Workspace > Environment` pill · Cmd+K search · Gateway health pill ·
  **Inbox** (approvals + incidents + system) · Help · avatar menu (Profile, One Access scope, Sign out).
- **Left sidebar 256px** (collapses to 64px): PLATFORM · ECOSYSTEM & MARKETPLACES · INTEGRATE & CONFIGURE · CONTEXT &
  MEMORY · AGENTIC HOME · GOVERN & OBSERVE · **INFRASTRUCTURE** · DEVELOPERS · ORGANIZATION ADMIN, with Settings and
  Help pinned.
- **Right rail 300px**: Governance Queue (plan freeze / approval awaiting / readback pending), Recent Activity with
  correlation IDs, indigo Role & Authority notice.
- **Status bar 28px**: `GATEWAY 7/7 · 2MS` · `MARKETPLACE SYNCED` · `OBSERVED 4M AGO` · verification level of the screen
  (declared / observed / executed) · `CONTRACT 2026-11-28.PLATFORM-RUNTIME.V1` · `BUILD SHA`.

### Agentic Home shell (screens 21–26, 57–59)
Same top bar with Agentic Home underlined; dedicated **260px** sidebar; collapsible **300px** inspector; same status bar.

| Group | Items |
| --- | --- |
| Work | New Work Session · Chats · Folders · Pinned Work |
| Build | Agents · Prompts & Slash Commands · Tools & MCP · Skills · Functions & Pipelines |
| Knowledge | Living Knowledge mounts · Files (read) · Memory (Personal · Agentic) · Context Bundles |
| Models | Models & Routing · Playground · Evaluations |
| Workspace | Artifacts & Canvas · Shared Sessions |
| Settings | Preferences · Memory consent · Tool permissions · Host sessions |

## 4. Navigation labels (exact)

**PLATFORM**: Overview; Activity & Readiness.
**ECOSYSTEM & MARKETPLACES**: Connector Marketplace; MCP Marketplace; Plugins, Skills & Accelerators; Connected AI Hosts.
**INTEGRATE & CONFIGURE**: Integration Manager; Activation Manager; Configuration Manager; Integration Routes & Mapping;
Capability Fabric & MCP Pool.
**CONTEXT & MEMORY**: Memory & Knowledge; Memory Planes & Triage; Book of Records & Spine Fabric; Context Bundles &
Projections; Files & Media; Continuity & Checkpoints; Pipelines & Event Backbone.
**AGENTIC HOME**: Twin Home & Chat; Agents & Live Runs; Models & Routing; Playground & Evaluations.
**GOVERN & OBSERVE**: Approvals & Execution; Governance Policies; Hermes Executions & Readback; Fortress Audit &
Traces; Observability & Health.
**INFRASTRUCTURE**: Service Management; Estate; Deployment & Release; Incidents & Change; Secrets & Bindings; Data
Operations.
**DEVELOPERS**: API Playground; API Keys & Service Principals; Webhooks & Deliveries; Request Logs & Usage.
**ORGANIZATION ADMIN**: Organization & Workspaces; Members & One Access; One Auth & Security; Usage & Metering; Billing;
Application Registry.

## 5. The infrastructure the UI must express (measured 2026-12-02)

| Class | Count |
| --- | --- |
| Host connectors (supported) | **9** — ChatGPT, Claude, Gemini, Cursor, GitHub Copilot, Microsoft 365 Copilot, Windsurf, Perplexity, Grok |
| Hosts discovered (catalogue only) | 39 |
| Integrations (curated) | **191** |
| MCP servers — curated / registered | 15 / **94** |
| Public Spine Network tools | 29 |
| Internal engineering MCPs | 11 (operator only) |
| Declared services / observed Workers | **44** / **57** |
| D1 · KV · Queues · Durable Objects | 10 · 19 · 30 · 22 |
| Workflows · AI Gateways · Vectorize · Hyperdrive | 3 · 3 · 2 · 2 |
| **R2** | **not readable — 403** |

## 6. Non-negotiable rules

1. No `L0–L6` or "Level N" labels anywhere in visible UI.
2. Never show contradictory live and fixture badges. The status bar states one truth.
3. Catalog visibility never implies execution permission — show the 7-stage lifecycle: Available → Installed → Bound →
   Enabled → Healthy → Authorized → Executable.
4. Context & Memory is a living, auto-updating knowledge base co-read by humans and AI; AI never silently overwrites
   canonical truth — auto-refresh from verified syncs, or queue through Triage for governed promotion.
5. Consequential execution always progresses Proposal (planHash) → Human Approval → Executing → Verifying Readback →
   Reconciled → Fortress Audit.
6. Every widget has an explicit state: verified live · partial · empty · not configured · contract required ·
   unavailable.
7. Destinations are always "Spine Fabric" — never Snowflake. Sample numbers are labelled as sample data.
8. Blend the references into one language: MuleSoft Anypoint (integration, exchange, routes, activation) · Supermemory +
   Notion (living context) · Open WebUI (Agentic Home) · OpenAI Platform and Grok Console (models, routing, playground,
   keys, traces).
9. **Declared / observed / executed is labelled on every infrastructure surface**, with observation time. A green dot
   requires an observation, never a declaration. Absence carries its reason — R2 reads "not readable (403)".
10. **Counts are fetched, never hard-coded.** 9 host connectors reads `aiHosts`; 94 reads the MCP registry.
11. **Every metric card names its window and source**; without an observation it renders `not observed`.
12. **The Application Registry is the single list of clients**; an application that is not registered does not appear in
    the switcher, and no authority lives in any UI.

---

# PART 2 — SCREEN INDEX (59)

| # | Screen | Shell |
| --- | --- | --- |
| 1–2 | Sign In / Sign Up · Workspace Onboarding | outside shell |
| 3–4 | Overview · Activity & Readiness | global |
| 5–8 | Connector Marketplace · MCP Marketplace · Plugins, Skills & Accelerators · Connected AI Hosts | global |
| 9–13 | Integration Manager · Activation Manager · Configuration Manager · Integration Routes & Mapping · Capability Fabric & MCP Pool | global |
| 14–20 | Living Context & Memory · Memory Planes & Triage · Book of Records & Spine Fabric · Context Bundles & Projections · Files, Documents & Media · Continuity & Checkpoints · Pipelines & Event Backbone | global |
| 21–26 | Agentic Home · Agents & Live Runs · Models & Routing · Playground & Evaluations · Prompts & Tools · Conversations | agentic |
| 27–31 | Approvals & Execution Plans · Governance Policies · Hermes Executions & Readback · Fortress Audit & Traces · Observability & Health | global |
| 32–35 | API Playground · API Keys & Service Principals · Webhooks & Deliveries · Request Logs & Usage | global |
| 36–40 | Organization & Workspaces · Access Control, One Auth & Billing · One Auth & Security · Billing, Metering & Quotas · Settings & Help | global |
| 41–42 | Operator Console · Operator surface pages (a–f) | operator dark |
| **43–44** | **Service Management — Registry · Detail (15 tabs)** | global/operator |
| **45** | **Deployment & Release Console** | operator dark |
| **46** | **Application Registry** | global |
| **47** | **Platform Analytics — visitors → activated tenants → active workspaces, usage, cost** | global |
| **48** | **Tenant Usage & Metering Detail** | global |
| **49** | **Secrets & Bindings Health** (names only, no values) | operator dark |
| **50** | **Incidents & Change Management** | operator dark |
| **51** | **Data Operations** (backups, restore drills, retention, residency, deletion receipts) | operator dark |
| **52** | **Unified Inbox** | global |
| **53** | **Global Search Results** | global |
| **54** | **Feature Flags & Experiments** | global |
| **55** | **Support Access & Impersonation** | operator dark |
| **56** | **Compliance & Evidence Centre** | global |
| **57–59** | **Agentic Home — Artifacts & Canvas · Functions & Pipelines · Settings** | agentic |

---

# PART 3 — where the detailed prompts live

| File | Contains |
| --- | --- |
| `docs/design/ux-pilot-screen-prompts.md` | the seven-line screen template + ten fully specified prompts (Connect, catalogue, integration detail, MCP server detail, configuration impact review, estate, service detail, topology, Account 360, first-run) |
| `docs/design/UX-PILOT-PACK-ADDITIONS.md` | the 17 new screens (43–59) with their sections, plus the reconciliation of pack figures against the measured estate |
| `docs/design/ux-pilot-full-prompt.md` | the earlier single-master version, kept for the product topology and compositions |
| this file | the one master context to paste, and the 59-screen index |

When UX Pilot truncates a prompt, keep the layout, the key components and three to five exact labels — never replace a
specific count with "several".
