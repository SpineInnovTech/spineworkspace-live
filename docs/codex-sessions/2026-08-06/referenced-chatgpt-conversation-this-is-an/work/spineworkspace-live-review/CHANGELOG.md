# Changelog

All notable changes to SpineWorkspace will be documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
- Added `@spineworkspace/projection-engine` as workspace dependency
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

## [0.x] — 2026-07-15 to 2026-07-20

### Added

- Schema AI service — platform layer between Discovery and Capability Registry
- Task management scheduling, cron, watch, templates, and MCP pool registrations
- Marketplace + Connector Activation Pipeline extracted from onboarding
- Cloudflare Pages deployment contract

### Changed

- Extracted onboarding as standalone route surface
- Domain docs moved to `docs/domains/`
- Repository cleanup — removed `.hermes`, `.iw`, `docs/status` bloat

### Fixed

- Render marketing routes directly instead of blank external redirect
- Sync `pnpm-lock.yaml` with `services/schema-ai`
- Connector catalog and marketing on Cloudflare restored

---

## [0.x] — 2026-07-01 to 2026-07-14

### Added

- Connector architecture foundation
- Normalizer service schema matrix
- Integration tests framework
- Auth init fallback timeout

### Changed

- Environment config and dependency versions updated
- CF deploy workflows pointed to root domain `spineworkspace.com`

---

## Versioning

- **Major** (X.0.0): Architecture-breaking changes, new runtime layers
- **Minor** (0.X.0): New features, capabilities, connector additions
- **Patch** (0.0.X): Bug fixes, documentation, configuration changes

## Links

- [GitHub Repository](https://github.com/NirmalPrinceJ/spineworkspace-live)
- [Architecture Decision Records](docs/adr/)
- [SharedWorkbench Contract](contracts/shared-workbench/)
