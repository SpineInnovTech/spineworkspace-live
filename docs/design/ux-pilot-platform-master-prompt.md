# UX Pilot — Platform design prompt (grounded in the deployed infrastructure)

Paste this into UX Pilot as the master prompt for the Platform design project.
It replaces the earlier "eight applications" prompt. Everything it asserts about the product's shape, modules,
services, hosts and states was measured in the repository and the live Cloudflare account on 2026-12-02. Where
something does not exist yet, it says so, and the design must say so too.

---

## 1. The product, as it actually is

Design **two applications**, not eight.

**1. Platform** — the headless Spine Intelligence Platform with a UI. One shell, one session, one deployment. Its
modules are routes inside that shell:

- Platform Console (customer configuration and integration)
- Configuration Manager (versioned configuration: drafts, validate, impact, apply, rollback, audit, drift)
- AI Workbench (Twin, agents, workflows, execution)
- Memory View (AI and organisational memory)
- Spine Fabric View (data, context, knowledge, continuity)
- Admin Console (customer administration)
- Operator Console (the platform estate: services, infrastructure, deployments, incidents)
- Marketplace (discovery, publishing, activation)

**2. Human Workbench** — a separate application for business work, released and rolled back on its own.

Marketing and Documentation are websites, not product applications. One Auth and One Access are shared services
with supporting UI (sign-in, invitations, organisation and workspace selection) that live inside the Platform shell.

Do not invent additional top-level applications. Do not give each module its own product identity, logo, palette or
navigation system.

## 1a. Three deployment compositions

The two applications compose; they are not a hierarchy.

| Composition | What the customer gets | Design consequence |
| --- | --- | --- |
| **Platform alone** | The Spine Intelligence Platform, consumed headlessly through API, SDK, MCP and AI hosts — with the Platform UI used for configuration, integration, data, governance and operations only | No Workbench surface anywhere: no work queue, no canvas, no domain navigation. The shell must be complete without it. |
| **Platform + Human Workbench** | Both, on one organisation, workspace, identity and context | An application switcher appears with exactly two destinations. Moving between them preserves organisation, workspace, selected entity and work continuity. |
| **Human Workbench with a Platform** | Business work, backed by that Platform's context, capabilities, Twin and governance | The Workbench is never standalone infrastructure: it always attaches to a Platform instance, and shows "not connected / platform unavailable" honestly when it cannot reach one. |

Rules the design must express:

- **The switcher is entitlement-driven.** One destination when only one product is licensed; two when both are. Never show a greyed-out Workbench to a Platform-only customer, and never show a Platform module to a Workbench-only user.
- **Platform is the substrate, not the parent.** A Workbench-only experience must not look like a cut-down Platform, and a Platform-only experience must not look like a Workbench with modules hidden.
- **Headless is a first-class customer.** Someone consuming the Platform through the API/MCP only still needs onboarding, keys, capability activation, usage and governance screens. Design them as complete, not as an afterthought to the Workbench.
- **Same context, two surfaces.** When both exist, the entity a user is looking at in the Workbench is the entity the Platform's data explorer shows, with the same identity, tenant and verification level.

## 2. The infrastructure the interface has to express

This is the point of the design. The Platform UI is the visible surface of a real estate, and it must be able to show
what is *actually running*, not a hand-written catalogue.

The deployed estate, observed in the live account:

| Resource class | Observed | Notes |
| --- | --- | --- |
| Cloudflare Workers | 57 | 48 are platform-prefixed |
| D1 databases | 10 | |
| KV namespaces | 19 | |
| Queues | 30 | |
| Durable Object namespaces | 22 | `script_ClassName` |
| Workflows | 3 | |
| AI Gateways | 3 | |
| Vectorize indexes | 2 | |
| Hyperdrive configs | 2 | |
| R2 buckets | **not readable** | the read token is refused `403`; the UI must show "not observed", never an empty green state |

The repository declares **44 services**. The Gateway serves that declaration at
`GET /api/v1/operations/services`, and by contract it contains **no health, version or uptime field** — it is
labelled `runtimeVerification: "unverified"`.

Therefore every infrastructure screen has three levels and must label which one it is showing:

- **Declared** — what the repository says should exist.
- **Observed** — what the provider reported, with the time of observation.
- **Executed** — an operation actually ran and was read back.

A screen that cannot observe something says **"not observed"** with the reason. It never renders a green dot, a
healthy badge or a plausible version it did not receive.

## 3. Design law

1. Nothing fabricated. No invented metrics, versions, deployment IDs, customer names, latencies or costs.
2. Every data region has: last observed time, source, and verification level.
3. An unavailable operation is an unavailable state naming its contract — not a disabled button pretending to exist.
4. Distinguish, always: available · installed · authorised · connected · authenticated · capability discovered ·
   execution ready · degraded · revoked.
5. Production and destructive controls are visually distinct and require review and confirmation.
6. Customer administration never shows operator surfaces. Operator surfaces are dark-first, dense, monospace
   identifiers; customer surfaces are ice-blue/white, dense but calm.

## 4. Platform shell

One shell for every module:

- Header: logo, **application switcher** (Platform · Human Workbench, entitlement-driven), **module switcher**
  (the seven Platform modules, shown only inside Platform), organisation selector, workspace selector, active domain,
  global search / command palette, notifications, approval badge, help, avatar.
- Left navigation: collapsible hierarchy, section groups, favourites, recents, counts, role-aware visibility.
- Main workspace: full-width, split-pane, tabbed resource workspaces, data tables, detail views, graphs, timelines.
- Right inspector: business context, relationships, source, Twin proposal, activity, approval state.
- Status bar: data freshness, last sync, active environment, projection status, connectivity, scope.

Switching modules preserves organisation, workspace, selected entity and work continuity. No repeated sign-in.

## 5. Module screen groups

Design each group as a set of list / detail / create / configure / error screens. These groups mirror the sixteen
management areas that already exist in the Console (122 views); extend them, do not replace them.

### 5.1 Overview & Operations (5 views)
Estate readiness, active incidents, deployment status, queue backlog, recent changes, operational risks.

### 5.2 Organisation & Identity (7)
Organisation, workspaces, members, invitations, roles, permissions, access review, session and support grants.

### 5.2a Configuration Manager

Configuration is its own surface, not a settings tab. The Gateway already serves
`/api/v1/configuration-lifecycle` — `drafts`, `versions`, `versions/{id}` with `validate`, `impact`, `apply`,
`rollback`, `audit`, plus `active` and `observe`.

Design: draft list · version detail with diff against active · validate result · **impact review** (which services,
hosts, tenants and capabilities change, and what breaks) · apply with approval · rollback · audit trail · observe
(active versus observed drift).

Show the state at all times: `draft → validated → impact-reviewed → applied → active`, plus `rolled-back` and
`drift-detected`. Apply is a governed operation with an approval step, never a save button.

Scope tabs: platform base · environment overlay · application · tenant · workspace. Configuration types: connector
configuration, capability bindings, MCP pool, agent configuration, model routing, feature flags, runtime manifests,
schema and field mappings, policies.

### 5.3 Integration Management (9)
Connector catalogue, connections, provider authorisation, scopes, connection health, reconnection, sync, webhooks,
integration flows with source→destination mapping.

### 5.4 MCP & Capabilities (7)
Tenant MCP Pool, server registry, server detail, tool discovery, tool schemas, capability authorisation, credential
bindings, quotas, health — with the nine connection states above.

### 5.5 Agents & Intelligence (9)
Agent registry, agent profile, configuration, active agents, runs, queues, coordination, performance, Twin
orchestration.

### 5.6 AI Providers & Models (7)
Providers, models, routing, limits, usage, cost, evaluation results.

### 5.7 Skills & Automation (7)
Skills library, toolkits, workflows, triggers, schedules, plans, versions.

### 5.8 Data & Context (9)
Fabric overview, data store explorer (schema · table · graph · events · lineage views), record inspector, context
graph, relationship explorer, projection explorer, context snapshots, data quality, normalisation pipeline
(analyze → classify → filter → refine → extract → validate → sanity → normalize) with per-stage input, output,
transformations, errors, duration, correlation ID and resulting entity.

### 5.9 Knowledge & Continuity (7)
Documents, collections, embeddings, vector indexes, semantic retrieval, memory containers, memory promotion,
continuity store, handoffs, resume points.

### 5.10 Governance & Security (9)
Policy registry, approval policies, access policies, pending approvals, approval history, audit, execution
receipts, secrets health (names and status only, never values), security incidents.

### 5.11 Infrastructure & Deployment (9)
- **Services management**: registry, detail with tabs Overview · Health · Deployments · APIs · Dependencies ·
  Bindings · Configuration · Queues · Storage · Logs · Metrics · Traces · Incidents · Audit · Operations.
- **Estate**: Worker, environment, observed version, deployed-at, binding count, service dependencies, drift against
  declared, verification level.
- **Applications**: registry, hostname binding, TLS, build status, version, screen registry — separating registered,
  configured, built, deployed, domain-bound, runtime-verified.
- **Data infrastructure**: Neon, D1, KV, R2, queues, Durable Objects, Vectorize, Hyperdrive — capacity, ownership,
  health, lifecycle, and the honest "not readable" state.
- **Topology map**: interactive, filterable by environment and category, health overlay, queue producer/consumer
  edges, incident impact, usable for diagnosis rather than decoration.

### 5.12 Observability (8)
Logs, metrics, traces, dependency maps, error rate, latency, availability, alerts, correlation IDs, health history.

### 5.13 Marketplace & Distribution (7)
Catalogue, search, categories, asset detail, dependencies, permissions, install / authorise / configure / activate,
installed assets; publisher dashboard, manifest editor, versions, channels, validation, publishing, usage.

### 5.14 Developer Center (8)
API registry, API explorer, endpoints, keys, service accounts, policies, rate limits, versions, SDK reference,
webhooks and examples.

### 5.15 Commercial Operations (7)
Subscriptions, entitlements, usage, quotas, resource consumption, capacity, cost allocation.

### 5.16 Settings (6)
Configuration registry, environment variables (values masked), feature flags, runtime and deployment manifests,
maintenance windows, notification preferences.

## 6. Human Workbench (separate application)

Business work only: Home · My Work (inbox, tasks, queue, approvals, history) · Communications · Personal (notes,
knowledge, memory, goals) · Work (domain modules, entities, KPIs, reports, canvases, workflows) · settings.

Two work modes sharing one authorised context: **Application mode** (dashboards, grids, forms, kanban, calendar,
timelines, workflow views, governed actions) and **Canvas mode** (pages, blocks, connected tables, formulas,
chips, live metrics, entity and context blocks, inline Twin proposals, approval blocks, version history).
Plus an **Application Builder** (palette · layout · binding inspector · hierarchy · projections as data sources ·
visibility · roles · preview · publish/rollback).

Design Account Success in full as the reference domain, then adapt — not relabel — for the other twelve domains.

## 7. Journeys to design end-to-end

1. Sign in → organisation → workspace → module of first use.
2. Declared estate → observed estate → drift → drill into a service's bindings and dependencies.
3. Integration: connector → authorise → connect → sync → inspect ingested record → lineage → governed correction.
4. Twin: observe → propose → review plan, context and impact → approve → execute → readback → reconcile → continue.
5. Marketplace: discover → dependencies → install → authorise → activate → land in the right module.
6. Human Workbench: Account 360 → canvas → plan → request Twin assistance → approve → verify.
7. Incident: alert → affected service → dependency map → queue backlog → failed message → correlation trace →
   governed retry → verification → resolution.
8. Module switch across all seven, preserving organisation, workspace and continuity.

## 8. Required states

Loading · empty · first-run · not configured · connected · disconnected · auth required · partial · unavailable ·
permission denied · degraded · pending approval · executing · success · failure · reconciliation pending ·
expired session · entitlement required.

Include at least three states on the estate screens specifically: observed, declared-only, and **not readable**
(the `403` case).

## 9. Visual direction

Customer modules: ice-blue / blue / white, slate typography, `#2563EB` primary, `#0F172A` text, `#E2E8F0` borders,
compact density, restrained accents.

Operator module: deep navy and graphite, dark-first, high-density tables, monospace for identifiers, explicit
environment banners, optional light theme.

Desktop-first at 1440 and 1920. Responsive variants only where the workflow survives. No gradients, glass effects,
oversized hero cards, generic AI illustration, or biological spine imagery — the brand is a connected data and
operational spine.

## 10. Deliverables

1. Design system: tokens, typography, spacing, 30+ components with nine states each.
2. Platform shell with module switcher and inspector.
3. The sixteen module groups in §5, each as list/detail/configure/error sets.
4. Estate, service detail, topology map, and deployment/release screens — the infrastructure core of this prompt.
5. Human Workbench: application mode, canvas mode, builder, Account Success, twelve domain variants.
6. Eight journeys from §7.
7. State library from §8, applied to the estate screens first.

Screen naming: `PLATFORM — <Module> — <Screen>` and `WB — <Domain> — <Screen>`. Shared components as instances,
not redrawn variants.

## 11. Do not design

- A separate application per module, or a Marketplace as an eighth product.
- Health, versions, uptime or cost that the platform cannot observe.
- Operator controls inside customer administration.
- Any infrastructure claim without its verification level and observation time.
- A dashboard-only Platform: the estate, service detail and topology screens carry the same weight as the Console.
