# Changelog

All notable changes to IntegrateWise will be documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

The same history is published as the projection changelog at
[`/changelog`](apps/web/src/content/changelog.ts). Entries added here should be reflected there.

---

## [Unreleased] — 2026-07-22 to 2026-07-29

### Added

#### Spine (`services/spine/`, `packages/spine-schema/`, `migrations/`)

- Canonical Spine schema — 114 tables, 39 indexes, and seed data
- Customer Zero account intelligence domain — 16 tables, 32 indexes, 3 views
- Migration and core schema scripts for Spine integration
- Governance hardening migrations plus a governance-state scaffold

#### Connectors and Marketplace (`packages/connectors/`, `services/gateway/`)

- Connector catalog completed at 64 connectors with real brand logos, served through the Gateway
- Connector catalog seed script and seeded catalog rows
- Vercel connector — catalog entry, Nango OAuth, webhook handler, and Gateway routing
- Marketplace acquisition contract, workspace discovery types, activation and connection endpoints

#### Platform Packages (`packages/`)

- `@integratewise/contracts` — frozen integration contracts
- `@integratewise/spine-network` — publishable MCP server for external AI tools (renamed from `spine-mcp`)
- Public SDK and Spine schema packages prepared for publication
- Platform API exposes the package and service catalogue

#### Capability Fabric (`services/mcp-pool/`)

- MCP pool filtering — `allowedTenants` / `allowedUsers` enforcement
- Model router configuration — aliases, providers, and routing policy
- Local Ollama tools for the Customer Zero MCP pool

### Changed

- Clerk is the canonical browser identity; Descope is a development fallback and is disabled in production
- `spine-store.server.ts` routes through the Gateway instead of reading the database directly
- Marketplace and discovery routes aligned to the canonical Spine contract
- Marketing CTAs replaced with the marketplace activation flow
- Releases run as staged core worker lanes with manual production dispatch

### Removed

- Deprecated `govern` and `act` workers, and the L2 worker, from the deployment configuration
- Broken lifecycle and capability mount references in the Spine

### Fixed

- Binding isolation for `iw-agent-runtime` and four further services (`env.test` / `env.prod`)
- `packages/core` build errors — duplicate identifiers, missing type aliases, enum usage in the router
- `spine-mcp` typecheck — node types, dependency install, and tsconfig cleanup

### Security

- Hardcoded secrets removed from `wrangler.toml` `[vars]` sections
- `DESCOPE_PROJECT_ID` moved out of the Gateway config and set via a secret binding per environment

---

## [1.0.0-alpha] — 2026-07-21

### Architecture Freeze

This release declares the **architecture freeze** for the composition layer. The core runtime responsibilities are now clearly separated and documented.

### Added

#### Projection Engine (`packages/projection-engine/`)

- **Sole composition layer** that produces `SharedWorkbench`
- `ProjectionEngine` class with `compose()`, `morningContext()`, `entity360()`, `inbox()` methods
- `EntityAssembler` — transforms raw spine entities into workbench shape
- `RelationshipResolver` — builds entity relationship graph
- `CapabilityResolver` — discovers and status-maps workspace capabilities
- `GovernanceEvaluator` — evaluates policy gates for each capability
- `KnowledgeEnricher` — attaches IQ Hub context (topics, learnings, conversations)
- `SignalEnricher` — attaches intelligence signals
- `ReadinessCalculator` — computes department operational readiness score
- Smoke tests (3/3 passing)

#### Frozen SharedWorkbench Contract (`contracts/shared-workbench/`)

- `v1.ts` — Canonical TypeScript types, frozen at v1.0.0
- `schema.json` — JSON Schema for validation
- `CHANGELOG.md` — Version history and change rules

#### Architecture Decision Records (`docs/adr/`)

- ADR-001: Projection Engine is the sole composition layer
- ADR-002: SharedWorkbench is the sole composed output
- ADR-003: Gateway never assembles entities
- ADR-004: Loader Runtime is the only canonical writer
- ADR-005: IQ Hub stores derived intelligence only
- ADR-006: Capability Fabric executes actions
- ADR-007: Governance at composition and execution

#### CI Architecture Boundary Checks (`scripts/check-architecture-boundaries.mjs`)

- R1: Gateway cannot import connector internals
- R2: UI packages cannot import backend Spine services directly
- R3: Only Projection Engine exports SharedWorkbench
- R4: Projection Engine cannot import UI packages
- R5: Gateway never constructs SharedWorkbench directly
- `--strict` flag for CI enforcement

#### Package Ownership Docs

- `packages/projection-engine/ARCHITECTURE.md` — responsibilities, prohibited behaviors
- `packages/connectors/ARCHITECTURE.md` — responsibilities, prohibited behaviors
- `packages/types/OWNERSHIP.md` — purpose, dependencies, public APIs
- `packages/core/OWNERSHIP.md` — purpose, dependencies, public APIs

### Changed

#### Gateway BFF (`services/gateway/`)

- `src/projections.ts` — Rewrote to delegate all composition to `ProjectionEngine`
- Added `@integratewise/projection-engine` as workspace dependency
- Gateway now handles only: auth, routing, response formatting

#### Web App (`apps/web/`)

- `useSpineData` hook now uses projection contracts
- Governed error panel for operational errors
- Department-specific workbench views (Sales, HR, Partnerships, etc.)
- Integrations view reachable from all workspace domains

### Removed

- `packages/shared/` — Empty, unused directory

### Fixed

- Blank page in production — lazy Descope init + committed build env
- `task-management` — register `tasks.watch` capability handler
- `schema-ai` — pass test script with no test files to unblock pre-push

### Architecture Rules (Enforced)

```
External Systems → Workspace Activation → Connector Runtime → Loader Runtime → Adaptive Spine → Projection Engine → SharedWorkbench → Gateway → Human + Twin → Capability Fabric → External Systems
```

**Closed operational loop. No package may produce `SharedWorkbench` except the Projection Engine.**

---

## [0.9.x] — 2026-07-15 to 2026-07-20

### Added

- Schema AI service — platform layer between Discovery and the Capability Registry (`services/schema-ai/`)
- Task management scheduling, cron parsing, watches, templates, dead-letter APIs, and MCP pool registrations (`services/task-management/`)
- Marketplace and Connector Activation Pipeline extracted from onboarding
- Human-in-the-loop orchestrator in the Gateway; ADK middleware for capability routing
- `/changelog`, `/portfolio`, and `/docs` surfaces with SEO assets (`apps/web/`)
- Cloudflare Pages deployment contract for `apps/web`

### Changed

- Onboarding extracted as a standalone route surface
- Domain docs moved to `docs/domains/`
- Marketing and workbench surfaces converted to slug-based routing
- Repository cleanup — removed `.hermes`, `.iw`, and `docs/status` bloat

### Fixed

- Render marketing routes directly instead of a blank external redirect
- Sync `pnpm-lock.yaml` with `services/schema-ai`
- Connector catalog and marketing on Cloudflare restored
- Gateway CORS headers attached to the public connector catalog and 401 responses

---

## [0.8.x] — 2026-07-01 to 2026-07-14

### Added

#### Identity and Connection Hub

- Descope connection hub — provider management MCP, OAuth contract, callback handler, authoritative connection resource IDs
- Web auth migrated Clerk → Stack Auth → Descope behind `VITE_DESCOPE_PROJECT_ID`
- Backend Descope session validation at the Gateway auth boundary

#### Workbench and Activation

- Operational Workbench — one surface with many entity lenses; Leads workbench with local-first writes
- Enterprise Activation Hub — outcome-led integration; Integration Manager and Configuration Manager modules
- Customer Zero activation flow (signup → enable → hydrate), Entity 360 schema, and resolving ingestion pipeline
- `@integratewise/workbench-config` — 12 role→capability mappings
- Platform boundary layer and capability-fabric router in `apps/web`
- Standalone signals service with `observe()` and `replay()`

#### Platform

- `@integratewise/sdk` built against the platform contracts
- Plane-aware capability fabric, AI marketplace, and workbench types
- Marketing site rebuilt as the canonical surface for `integratewise.ai`

### Changed

- `CustomerZeroRouter` replaced by `LifecycleRouter`
- Dead route files and mock-data consumers quarantined out of the routed surface
- Archive of stale code; `apps/web` rebuilt around the App Router

### Fixed

- Connector catalog made public for onboarding; BFF service binding corrected
- Wrangler pinned to 4.76.0 across packages to resolve import-source build errors
- Vercel SPA rewrites, `robots.txt`, and `sitemap.xml` restored for slug routing

### Security

- P0 hardening — JWT validation, tenant isolation, and credential handling
- Gateway and SDK — CORS, SQL injection validation, EventSource auth fallback, and security headers

---

## [0.7.x] — 2026-06-16 to 2026-06-30

### Added

- Canonical handoff package — Zod schema, state machine, `transitionTo` helper, outcome ingestion API, and timeout durable object
- Projection facade layer with context gating and capability-oriented resolution
- `@integratewise/sdk` and `@integratewise/ui` extracted from `apps/web`
- Google and GitHub social login end to end (Gateway OAuth → platform JWT)
- Nango Connect wired end to end — session route, connect modal, tenant connector store
- Memory Hub and Approval Center component sets
- Tenant configuration table, `getTenantClass` helper, and dispatch guard

### Changed

- **De-Supabase** — active services migrated to a D1-primary data path (connector token store, workflow reads, pipeline writes, normalizer, entity cache)
- Memory writeback hardened with retry, structured logging, and a dead-letter queue
- Chat moved to AI SDK v5 `useChat` with Workers AI streaming

### Removed

- Supabase bindings, `packages/supabase`, and dead REST helper paths

### Fixed

- Onboarding demo path reaches the workbench in seconds instead of stalling on the safety timer
- Dashboard renders the chosen domain only, with no implicit work-domain default
- Top-level `await` in the Spine client that blanked the app

### Security

- Hardcoded WebUI password removed from scripts
- Misleading service bindings removed; OAuth private key binding enabled per environment

---

## [0.6.x] — 2026-06-01 to 2026-06-15

### Added

- Gateway auth endpoints (signup, login, session) and projection endpoints (morning context, Entity 360, governance, inbox)
- `@integratewise/adk` — capability resolver, agent registry, and spine cache
- Tenant-isolated agent runtime with JWT verification, durable objects, streaming chat, and model fallback
- Native Twin surface on the Cloudflare runtime, replacing the embedded external chat
- GitHub → canonical Spine entity mapping and an engineering projection read path
- Bulk memory indexer over AI Search; encrypted vault writes through the pipeline
- Multi-environment deployment (dev / test / prod) with observability on all services

### Changed

- Auth migrated from Supabase to Cloudflare Access and Gateway JWT
- Spine v2 consolidated into the pipeline with strict schema-based reads and writes
- Onboarding hydrates the Spine schema directly from D1

### Fixed

- Typecheck cleared across packages (37/37 green) and CI lint toolchain installed
- Design tokens registered so brand utilities render instead of no-ops
- Single projection-context authority — resolves the domain/header split between departments

### Security

- Internal-only `SERVICE_SECRET` gate on the pipeline
- Nango webhook ingress with HMAC signature verification
- Hardcoded MCP key fallback removed

---

## [0.5.x] — 2026-05-01 to 2026-05-31

### Added

- Hermes execution layer worker with synthesis pipeline, knowledge model, and outcome queue consumer
- Memory substrate — conversational and organisation memory schemas, continuity service, and memory routes on the pipeline
- Gateway resilience layer — retry, circuit breaker, model switching, and health probes
- Personal and Work shells with shared cognition overlays
- MCP memory-layer tools with triage-bot-only write protection

### Changed

- Signal analysis rewritten in TypeScript, removing the Python client from the product path
- Sidebar navigation rewritten around a locked three-section pattern with projection rules enforced

### Fixed

- Mock approvals, random values, and hardcoded KPI trends removed from domain views

### Security

- MCP connector rate limiting; upstream origin hidden and routed only through Cloudflare

---

## [0.4.x] — 2026-04-01 to 2026-04-30

### Added

- Entity 360 API — unified data surface for the Twin, with an identity resolution review flow
- Human-in-the-loop approval queue wired into work surfaces, with action templates, execution status, and write-back
- Entity-scoped Twin chat grounded in Entity 360 context
- Billing wired end to end — signup → checkout → entitlements
- Six India and Dubai market connectors (Google Sheets, Tally, Razorpay, Vyapar, Khatabook, Shiprocket)
- Docs sync with automatic sidebar generation

### Changed

- Schema-driven sync replaces placeholder connector wiring across 52 sync adapters
- Product positioning consolidated on 20 products and three surfaces

### Removed

- Hardcoded and demo data across production UI; 75 dead or duplicated UI files

### Fixed

- Atomic tenant provisioning on signup, resolving the tenant-undefined race during onboarding
- API envelope unwrapping aligned across all consumers
- Dev port collisions and gateway 500 loop resolved

### Security

- Archived docs containing a committed API key removed from the repository

---

## [0.3.x] — 2026-03-01 to 2026-03-31

### Added

- Outcome learning and the automated adjustment loop, with supporting migrations
- Governance approval enforcement in the triage flow
- Customer success and support connector set
- Progressive onboarding flow wired to the workspace and Spine layers
- Analytics backend with a real-time stream

### Changed

- Signal pipeline hardened — canonical ID extraction and contract-drift tests
- Schema-driven architecture wiring across the frontend and BFF
- Design system consolidated on brand tokens across landing, workspace, and shell surfaces

### Fixed

- Landing and workspace UI regressions — CTA rendering, sticky header overlap, and typography constraints

### Security

- Workspace data isolation, module RBAC guard, and removal of production developer tooling

---

## [0.2.x] — 2026-02-12 to 2026-02-28

### Added

- Monorepo consolidated — web app, packages, services, and docs in a single repository with shared TypeScript config and CI
- Role-based unified shell with domain injection — 150+ roles and four domain shells
- RBAC middleware, permission checking, and a user context API
- Canonical Spine entity types and the first architecture diagram

### Changed

- Backend architecture consolidated from the marketing repository into this one

### Removed

- Marketing landing pages and admin/tenant UI components that belong to other surfaces

### Security

- Secrets removed from the repository and ignore rules established

---

## [0.1.x] — 2026-01-01 to 2026-01-31 (pre-platform)

History from `integratewise/integratewise-ai-workspace`, `integratewise/integratewise-os`, and
`integratewise/v0-integratewise-core-engine`, before this repository existed.

### Added

- Edge-first multi-tenant workspace — three-lens routing, canonical page set, and the supporting
  database schema
- AI Loader — two-stage architecture with SPINE contracts, governance, operational health, and a
  file ingestion endpoint
- Two-Loop architecture (Context-to-Truth and Tool-to-Truth) with SQL schemas and services
- Flow system — AI relay webhook handler, embeddings service, triage centre, triage bot, Slack app,
  and a webhook suite of 30+ endpoints with a tool registry
- Core engine with database and AI routing; Coda Pack agents and blueprints integrated
- Technical Account Management cockpit, admin console with governance controls, and the
  Control Center surface
- Multi-provider auth (Google, Microsoft, email/password) with OAuth connectors for connected tools
- Billing and bring-your-own-model integration
- Dynamic theme system with an OKLCH token set and lens switching
- 4 Hats architecture prototype in `integratewise-os` — home page, top navigation, and basic RBAC

### Changed

- Repositories consolidated into a single monorepo with Turborepo, isolated builds, and consolidated
  CI/CD workflows
- Namespace migrated from `@iw/*` to `@integratewise/*`
- Secrets management moved to Doppler

### Fixed

- OAuth callback redirects, duplicate auth routes, and schema mismatches in the integration flow
- Duplicate component, hook, and CSS trees removed after the consolidation

---

## [0.0.x] — 2025-12-02 to 2025-12-31 (pre-platform)

The first IntegrateWise builds: a public marketing site, then the first workspace application.

### Added

- IntegrateWise marketing site — platform, agents, services, solutions, pricing, resources, about,
  and contact pages, deployed to Cloudflare Pages via GitHub Actions
- Contact forms wired to a Google Apps Script backend
- Monorepo restructure carrying the complete webhook integrations
- IntegrateWise OS application added to the monorepo, with a demo login and customer success landing
- Canonical backend with auth, webhooks, and operational runbooks
- Multi-model orchestration for the landing experience

### Changed

- Brand messaging normalised on "Normalize once. Render anywhere." with a semantic colour system
- Auth consolidated onto a single provider
- Database separation introduced for tenant isolation

### Security

- Security audit completed with data-leak fixes, Slack webhook signature verification, and React
  Server Components CVE remediation

---

## Versioning

- **Major** (X.0.0): Architecture-breaking changes, new runtime layers
- **Minor** (0.X.0): New features, capabilities, connector additions
- **Patch** (0.0.X): Bug fixes, documentation, configuration changes

## Links

- [GitHub Repository](https://github.com/NirmalPrinceJ/integratewise-live)
- [Architecture Decision Records](docs/adr/)
- [SharedWorkbench Contract](contracts/shared-workbench/)
- [Projection changelog surface](apps/web/src/content/changelog.ts)
