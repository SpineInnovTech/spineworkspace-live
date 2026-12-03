# UX Pilot — Full master prompt (Spine Platform + Human Workbench)

Paste as the master prompt. Every count, host, resource and endpoint below was measured in the repository or the live
Cloudflare account on 2026-12-02. Where something does not exist, the prompt says so and the design must say so too.

---

## 1. What to design

Two applications, not eight.

**Platform** — the Spine Intelligence Platform with a UI. One shell, one session. Its modules:
Platform Console · **Hosts & Integrations** · **Configuration Manager** · MCP & Capabilities · Data & Context ·
Knowledge & Continuity · Agents & Intelligence · Governance & Execution · Infrastructure & Deployment · Observability ·
Marketplace · Developer Center · Commercial · Settings.

**Human Workbench** — business work, its own application, own release and rollback.

Marketing and Documentation are websites. One Auth and One Access are services with supporting UI (sign-in,
invitations, organisation and workspace selection) inside the Platform shell.

### The Platform is the product; every UI is a client

Human Workbench may be adopted, declined, or replaced by a customer-built UI. The Platform must therefore be complete
without it: headless contracts (identity, handoff, projections/view specs, capabilities, approvals, freshness,
provenance) are the product; our screens are reference clients. No authority lives in a UI.

### Four compositions

| Composition | Customer gets | Design consequence |
| --- | --- | --- |
| Platform alone | headless use via API/SDK/MCP, plus the Platform UI for configuration and operations | no Workbench surface anywhere |
| Platform + Human Workbench | both, one org/workspace/identity/context | application switcher with exactly two destinations |
| Human Workbench with a Platform | business work on that Platform's context | always attaches to a Platform; shows "platform unavailable" honestly |
| **Custom UI** | the customer's own screens over the same contracts | design the *contract surface* too: what a third-party UI can render (view specs), what it can invoke (capabilities), and what it can never hold (authority, mappings, data access) |

The switcher is entitlement-driven. Platform is the substrate, never the parent. Headless customers need complete
onboarding, keys, activation, usage and governance screens.

## 2. The infrastructure the UI must express

| Class | Count |
| --- | --- |
| **Host connectors** (supported) | **9** — ChatGPT, Claude, Gemini, Cursor, GitHub Copilot, Microsoft 365 Copilot, Windsurf, Perplexity, Grok |
| Hosts discovered (catalogue only) | 39, all evidence level 1 |
| Host extractor adapters | 20 |
| Integrations (curated connectors) | **191** |
| MCP servers — curated | 15 |
| MCP servers — registered | **94** |
| Public Spine Network tools | 29 |
| Internal engineering MCPs | 11 (operator-visible only) |
| Declared services | **44**, served with `runtimeVerification: "unverified"` and no health/version field by contract |
| Observed Workers | **57** (48 platform-prefixed) |
| D1 · KV · Queues · Durable Objects | 10 · 19 · 30 · 22 |
| Workflows · AI Gateways · Vectorize · Hyperdrive | 3 · 3 · 2 · 2 |
| **R2** | **not readable — token refused 403** |

Discovery ≠ support ≠ connection: 39 hosts discovered, 9 supported, N connected per tenant. The UI must show that
distinction everywhere.

## 3. Design law

1. **Declared / observed / executed are labelled on every infrastructure surface**, with observation time on observed
   data. A green dot requires an observation, never a declaration.
2. **Counts are fetched, never hard-coded.** "9 host connectors" reads `aiHosts`; "94" reads the MCP registry.
3. **Absence carries its reason.** R2 shows "not readable (403)"; an unexecuted capability shows "authorised,
   unexecuted". No greyed-out buttons pretending to exist.
4. **Six MCP badges**: available · installed · authorised · connected · tool-verified · execution ready, plus
   degraded · revoked · failed.
5. Production and destructive controls are visually distinct and approval-gated.
6. Customer administration never shows operator surfaces.

## 4. Shell

Header: logo · application switcher (Platform / Human Workbench, entitlement-driven) · module switcher · organisation
selector · workspace selector · active domain · global search / command palette · notifications · approvals · help ·
avatar.

Left nav: collapsible groups, favourites, recents, counts, role-aware. **Hosts & Integrations sit first**, above
capabilities, MCP and agents.

Main workspace: full-width, split-pane, tabbed resource workspaces, tables, detail views, graphs, timelines.
Right inspector: business context, relationships, source, Twin proposal, activity, approvals.
Status bar: data freshness, last sync, environment, projection status, connectivity, scope.

## 5. Module order and screen groups

### 5.1 Hosts & Integrations (first)
Two objects, one screen region, hosts first.

- **Host connectors (9)** — `auth_owner = host`, `transport = host-bridge`. Credential lives on the host; Spine stores
  nothing. Badge reads "authorised in <host>". No credential field ever appears.
- **Integrations (191)** — provider OAuth, Composio-managed, or webhook/API key. Credential in the tenant-scoped
  connection.
- Ladder: `catalogue → authorised → connected → syncing → synced`, plus `degraded`, `revoked`, `failed`.
- Each row: what it reads, what it can write, who authorised it, when it expires.
- Screens: catalogue, filters, host connector detail, integration detail, connection health, reconnection, sync run
  detail with per-object counts, webhook deliveries, mapping review.

### 5.2 Configuration Manager
Configuration is a versioned artefact, not a settings tab. Gateway contract:
`/api/v1/configuration-lifecycle` — `drafts`, `versions`, `versions/{id}`, `/validate`, `/impact`, `/apply`,
`/rollback`, `/audit`, `active`, `observe`.

- State ladder shown at all times: `draft → validated → impact-reviewed → applied → active`, plus `rolled-back`,
  `drift-detected`.
- **Impact review is its own screen**: which services, hosts, tenants and capabilities change, and what breaks.
- Apply is approval-gated; rollback and audit are peers.
- Scope tabs: platform base · environment overlay · application · tenant · workspace.
- Types: connector configuration, capability bindings, MCP pool config, agent configuration, model routing, feature
  flags, runtime manifests, schema and field mappings, policies.

### 5.3 Platform Console
Overview, organisation and workspaces, users, groups, roles, permissions, security, API access, billing, usage,
quotas, settings.

### 5.4 MCP & Capabilities
Tenant MCP Pool (title carries the tenant's name), server registry, server detail, tool list with schemas, capability
binding, per-role authorisation, quotas, health, revocation.

### 5.5 Data & Context
Fabric overview · data store explorer (schema · table · graph · events · lineage) · record inspector · context graph ·
relationship explorer · projection explorer · context snapshots · data quality · normalisation pipeline
(analyze → classify → filter → refine → extract → validate → sanity → normalize) with per-stage input, output,
transformations, errors, duration, correlation ID, resulting entity.

### 5.6 Knowledge & Continuity
Documents, collections, embeddings, vector indexes, semantic retrieval, memory containers, memory promotion,
continuity store, handoffs, resume points.

### 5.7 Agents & Intelligence
Agent registry, profile, configuration, active agents, runs, queues, coordination, performance, Twin orchestration,
AI hosts and model routing.

### 5.8 Governance & Execution
Policy registry, approval policies, pending approvals, history, audit, execution receipts, secrets health (names and
status only), security incidents. Execution: propose → approve → execute → readback → reconcile, each stage observable.

### 5.9 Infrastructure & Deployment (operator, dark-first)
- **Estate**: per Worker — environment, observed version, deployed-at, binding count, service dependencies, drift
  against declared, verification level.
- **Services**: registry and detail with tabs Overview · Health · Deployments · APIs · Dependencies · Bindings ·
  Configuration · Queues · Storage · Logs · Metrics · Traces · Incidents · Audit · Operations.
- **Applications**: registry, hostname binding, TLS, build status, version, screen registry — separating registered,
  configured, built, deployed, domain-bound, runtime-verified.
- **Data infrastructure**: Neon, D1, KV, R2, queues, Durable Objects, Vectorize, Hyperdrive — capacity, ownership,
  health, lifecycle, and the honest "not readable" state.
- **Topology map**: interactive, filterable by environment and category, health overlay, queue producer/consumer
  edges, incident impact — usable for diagnosis, not decoration.

### 5.10 Observability
Logs, metrics, traces, dependency maps, error rate, latency, availability, alerts, correlation IDs, health history.

### 5.11 Marketplace
Catalogue, search, categories, asset detail, dependencies, permissions, install/authorise/configure/activate,
installed assets; publisher dashboard, manifest editor, versions, channels, validation, publishing, usage.

### 5.12 Developer Center
API registry, explorer, endpoints, keys, service accounts, policies, rate limits, versions, SDK reference, webhooks,
the 29 public MCP tools and the 11 internal MCPs (operator-visible only).

### 5.13 Commercial · 5.14 Settings
Subscriptions, entitlements, usage, quotas, cost allocation. Configuration registry, environment variables (masked),
feature flags, runtime and deployment manifests, maintenance windows.

## 6. Human Workbench

Business work only: Home · My Work (inbox, tasks, queue, approvals, history) · Communications · Personal (notes,
knowledge, memory, goals) · Work (domain modules, entities, KPIs, reports, canvases, workflows) · settings.

Two modes sharing one authorised context: **Application** (dashboards, grids, forms, kanban, calendar, timelines,
workflow views, governed actions) and **Canvas** (pages, blocks, connected tables, formulas, chips, live metrics,
entity and context blocks, inline Twin proposals, approval blocks, version history). Plus **Application Builder**
(palette · layout · binding inspector · hierarchy · projections as data sources · visibility · roles · preview ·
publish/rollback).

Account Success first, in full. Then twelve domains adapted — not relabelled.

## 7. Onboarding — four screens

1. **Sign in** — email code or SSO.
2. **Name your workspace** — one field plus one choice: *Business work* or *Platform only*. One call creates
   organisation, primary workspace and Base Spine v1.
3. **Connect** — host connectors (9) first, integrations (191) second, or skip.
4. **Land** — product home plus a three-row checklist (connect another source · activate one capability · invite a
   teammate or create an API key).

Industry and role are asked later, in context. Nothing blocks on them.

## 8. States

Loading · empty · first-run · not configured · connected · disconnected · auth required · partial · unavailable ·
permission denied · degraded · pending approval · executing · success · failure · reconciliation pending ·
expired session · entitlement required.

On estate screens specifically: observed · declared-only · **not readable (403)**.

## 9. Visual direction

Customer modules: ice-blue / blue / white; `#2563EB` primary, `#0F172A` text, `#E2E8F0` borders; compact density;
restrained accents.

Operator module: deep navy and graphite, dark-first, high-density tables, monospace identifiers, explicit environment
banners, optional light theme.

Desktop-first 1440 and 1920. No gradients, glass, oversized hero cards, generic AI illustration or biological spine
imagery.

## 10. Deliverables

1. Design system: tokens and 30+ components, nine states each.
2. Shell with application and module switchers, inspector, status bar.
3. Modules in the order of §5 — Hosts & Integrations and Configuration Manager are not optional.
4. Estate, service detail and topology screens — the infrastructure core.
5. Human Workbench: two modes, builder, Account Success, twelve domain variants.
6. Onboarding: the four screens plus invitation accept.
7. State library, applied to the estate screens first.

Naming: `PLATFORM — <Module> — <Screen>`, `WB — <Domain> — <Screen>`. Shared components as instances.

## 11. Do not design

- A separate application per module, or Marketplace as an eighth product.
- Health, versions, uptime or cost the platform cannot observe.
- Operator controls inside customer administration.
- Any infrastructure claim without its verification level and observation time.
- A dashboard-only Platform: estate, service detail and topology carry equal weight to the Console.
