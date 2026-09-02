<!-- DOCUMENT CLASS: SOPS | SOURCE: 37_DEPLOYMENT_RELEASE_AND_RUNBOOKS.md -->

# Deployment, Release & Runbooks

## Deployment layers

```text
Product
Platform
Services
Workers
Workflows
Agents
MCP
Infrastructure
```

## Release sequence

```text
Contract Change
→ Tests
→ Service Build
→ Deployment
→ Smoke Test
→ Observability
→ Reconciliation Check
→ Rollout
```

## Runbook categories

### Connector failure
- inspect auth;
- inspect provider status;
- inspect queue;
- retry only when idempotent;
- re-ingest after recovery.

### Workflow failure
- inspect Work;
- inspect execution state;
- inspect receipt;
- reconcile before retry.

### Agent failure
- preserve Work state;
- record failed handoff;
- allow Twin to reallocate or escalate.

### Projection failure
- preserve canonical state;
- rebuild derived projection;
- invalidate stale cache.

### Memory promotion failure
- preserve candidate;
- do not mark published;
- replay promotion safely.

## Release rule

No deployment may redefine canonical business semantics without the applicable contract/ADR update.
