# Integration Manager: Connecting External Systems

## Purpose

The Integration Manager is the gateway through which external systems connect to the Spine Workspace. It orchestrates the full onboarding cycle: discovery → credential provisioning → normalization → Spine store insertion → projection refresh.

## Core Responsibilities

### 1. Connector Registry
- Maintains a catalog of 65+ connector definitions
- Each connector specifies: provider name, OAuth flow, credential requirements, normalization map, API endpoints
- Connector metadata stored in `packages/connector/`
- New connectors must pass governance review before registration

### 2. OAuth & Credential Provisioning
- OAuth 2.0 authorization code flow with PKCE
- Credentials never transitively reach the browser (server-only packages conventional boundary)
- Credential scopes are tenant-bound and consented
- Secret storage: Cloudflare Secrets Store (`SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET`)

### 3. Normalization Pipeline
- **Flow A**: Provider → spine_entities Neon (canonical entity IDs)
- **Flow B**: Provider → KNOWLEDGE_QUEUE → Pipeline → Spine → Workbench projection
- **Flow C**: Provider → _graph + _lineage via canonical IDs
- Normalizer resides in `packages/normalizer/`
- `services/pipeline/src/normalizer/index.ts` contains the canonical writer (D1 target per §29, R12 boundary)

### 4. Spine Store Insertion
- Per-tenant D1 database (Neon control-plane)
- Canonical Spine entities inserted with tenant isolation
- Boundary rule R-12: D1→Neon migration with `validateBoundaryGuard()`
- Source provenance encoded on all inserts

### 5. Projection Refresh
- After normalization + Spine insertion, projection resolver recompiles
- Active Context Bundle materializes from: operational truth + knowledge + memory + signals + evidence
- Projection invalidation keys: `CURRENT/STALE/FAILED`
- Adaptive Spine preserves continuity across refresh

## Connection Binding contract (per §31)

Every connection binding must be:
- **Tenant-bound**: scoped to the requesting tenant
- **Consented**: user has explicitly authorized the connection
- **Scoped**: credentials limited to necessary permissions (least privilege)
- **Revocable**: any user can revoke at any time
- **Never contains**: credentials/session cookies/unrestricted grants

## Key Files

- `packages/connector/` — Connector registry and OAuth flow
- `packages/normalizer/` — Provider → canonical Spine normalization
- `services/pipeline/src/normalizer/index.ts` — CanonicalSpineWriter; D1 target per §29
- `scripts/release/validate-platform-deployment.sh` — Validates deployment policy
- `flow_contracts.yaml` — Flow A/B/C definitions
- `packages/govern/` — Governance policy and approval flow