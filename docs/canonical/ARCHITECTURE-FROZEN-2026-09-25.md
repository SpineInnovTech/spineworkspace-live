# SpineWorkspace Canonical Architecture
## Frozen 2026-09-25

**Status:** Canonical architecture statement — frozen until ADR supersedes.

---

## What Spine Fabric IS

> **Spine Fabric is the governed Business Context and canonical-state fabric, backed by structured, unstructured, knowledge, memory, and evidence storage planes.**

```
SPINE FABRIC
│
├── Canonical structured state     → Neon
├── Evidence / artifacts           → R2 + metadata
├── Knowledge                      → documents + chunks + embeddings
├── Edge operational state         → D1
└── Governed memory                → staging → approval → publication
```

Semantic center:

```
Goals / Objectives / KPIs / Priorities
Entities / Relationships / Current State
Signals / Risks / Work / Decisions / Commitments
Evidence / Source References
```

**Canonical rule:**
> Store the business truth that matters. Store or link enough evidence to support it. Reference the native source for deeper detail.

Spine does NOT copy every source document, email, GitHub object, database row, image, or provider payload.

---

## Host Authentication Architecture

> **Every host entering SpineWorkspace must resolve to a trusted Descope-governed principal before it can access Spine. Hosts may retain their native authentication mechanisms for their own connections.**

```
ONE TRUST AUTHORITY        MANY CONNECTION AUTH METHODS
        =                           =
Descope + Gateway           host-owned OAuth
                            Nango OAuth
                            MCP credentials
                            CLI credentials
                            managed connectors
```

### Two separate identities (must not collapse)

**SpineWorkspace identity:**
```
Host instance → host credential/delegated identity → Gateway validation
→ canonical host principal → tenant → workspace → allowed scopes
→ capabilities → HostBinding → Spine Tools
```

**Provider connection:**
```
HostBinding → host-owned provider connection → GitHub/Vercel/Neon/etc.
```

### Host table

| Host | IW Identity Path | Provider Credential Ownership | State |
|---|---|---|---|
| Claude Code | Descope host/service principal | Claude/local environment | Provision |
| Cursor | Descope host/service principal | Cursor/local environment | Provision |
| OpenCode | Descope host/service principal | local environment | Provision |
| Zed | Descope host/service principal | Zed/local environment | Bind/certify |
| Devin | Descope host/service principal | Devin | Provision |
| Codex | Gateway-bound host identity; tunnel credential available | Codex environment | Needs Descope binding |
| ChatGPT | Descope-governed IW identity + delegated connection | OAuth/connected environment | Certify |
| Jules | Descope-governed IW identity + delegated connection | OAuth/connected environment | Certify |

### Provisioning rules

- Distinct credential per host/instance where practical
- Store only secret references in runtime config
- Rotate credentials independently
- Record issuance/revocation and last verification
- Revoked host identity fails closed (never deletes canonical Business Context)
- Host credential cannot self-assert: tenant_id, workspace_id, role, admin, approval authority

---

## Complete Product Flow

```
PUBLIC EXPERIENCE
─────────────────────────────────────
spineworkspace.com
        ↓
Domain/Subdomain Landing
        ↓
Descope
        ↓
Trusted Principal
        ↓
Tenant / Workspace / Permissions


ACTIVATION
─────────────────────────────────────
Discover existing hosts
        ↓
Discover MCPs / tools / providers
        ↓
Resolve External Accounts
        ↓
HostBindings / CapabilityRoutes
        ↓
Connected Ecosystem


OBSERVATION + CANONICALIZATION
─────────────────────────────────────
Host / MCP / Provider / Tool
        ↓
RawObservation
        ↓
Loader
        ↓
Normalizer
        ↓
Business significance
        ↓
Pipeline
        ↓
Spine Fabric


SPINE FABRIC
─────────────────────────────────────
Business Context
├── Goals / Objectives
├── KPIs / Priorities
├── Entities / Relationships
├── Current State
├── Signals / Risks
├── Work
├── Decisions / Commitments
├── Evidence
└── Source References

Supporting planes:
Neon / D1 / R2 / embeddings / governed memory


PROJECTION
─────────────────────────────────────
Spine
        ↓
Gateway
        ↓
AuthorizedProjectionPayload
        ↓
SharedWorkbench
        ↓
Projection State
        ↓
ViewBinding
        ↓
6 View Adapters
        ↓
Domain Workbench


INTELLIGENCE
─────────────────────────────────────
Business Context + Work
        ↓
Contextual Twin
        ↓
OODA
        ↓
CapabilityIntent


EXECUTION
─────────────────────────────────────
CapabilityIntent
        ↓
Governance
        ↓
Immutable authorized plan
        ↓
Capability Resolver
        ↓
HostBinding / MCP / Managed / IW-native
        ↓
Claude / Devin / ChatGPT / Jules / etc.
        ↓
Provider/source operation


VERIFICATION
─────────────────────────────────────
Execution receipt
        ↓
Source readback
        ↓
RawObservation
        ↓
Loader
        ↓
Normalizer
        ↓
Expected vs Observed
        ↓
MATCHED / PARTIAL / DIVERGENT / UNKNOWN
        ↓
Pipeline
        ↓
Spine


CONTINUITY
─────────────────────────────────────
Updated Spine
        ↓
Projection refresh
        ↓
Same Work W
        ↓
Any other authorized host
```

---

## Product State

| Area | State |
|---|---|
| Architecture/contracts | **Structurally complete** |
| Marketing/domain entry | **Built** |
| Descope authentication | **Working** |
| Discovery-first onboarding | **Working** |
| Host discovery | **Working with real environment data** |
| Projection framework | **Built** |
| View catalog | **Built** |
| Live-data rollout across views | **Partial** |
| Real ingress → Spine | **Needs certification** |
| Governed host execution | **Needs certification** |
| Source readback/reconciliation | **Needs certification** |
| Cross-agent continuation | **Needs certification** |

---

## Three Parallel Closures

### A. Projection Closure
```
Spine → SharedWorkbench → all operational views
```

### B. Connected Runtime Closure
```
Host/source → Loader → Normalizer → Spine
→ Work → CapabilityIntent → execution
→ observation → reconciliation → Spine
```

### C. Host Continuity Closure
```
Agent A → Work W → Agent B executes → Spine reconciles → Agent C continues
```

---

## Next Milestone

One fully proven business lifecycle:

```
Real provider observation → Loader → Normalizer → Spine

Goal → KPI → Signal → Work W

Spine → LIVE SharedWorkbench → Domain View

Work W → Twin/OODA → CapabilityIntent → Governance
→ Host/MCP execution

Provider changes → Source readback → Loader → Normalizer
→ Reconciliation → Spine

Spine → Projection refresh

Another host → get_work(W) → receives updated Work
```

Once that lifecycle is certified, remaining views are **projection rollout**, not architectural unknowns.

---

## Frozen Conclusion

> **The product architecture is structurally complete. Spine Fabric is the governed Business Context and canonical-state fabric across heterogeneous storage planes. The remaining delivery work is live projection rollout plus runtime certification of ingress, governed execution, reconciliation, and cross-agent continuity.**
