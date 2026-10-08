# Projection coverage canon

**Status:** ACCEPTED — 2026-10-07

> **Projection names are evidence claims.** SpineWorkspace must not expose a “360”, “health”, “risk”, “intelligence”, or similar comprehensive view unless the tenant has sufficient connected and normalized **semantic context domains** to substantiate that projection.

## Principle

Completeness is **coverage-driven legitimacy**, not time-based hydration and not connector brand checklists.

```text
Connected sources
      ↓
Discovery
      ↓
Available capabilities
      ↓
Normalized canonical business context
      ↓
Context-domain coverage evaluation
      ↓
Projection eligibility
```

Requirements are **semantic** (customer, commercial, support, communications, work, …), not vendor-specific (Salesforce vs HubSpot).

## Account 360 contract (reference)

| Eligibility | Typical available context | UI label |
| --- | --- | --- |
| `UNAVAILABLE` | No substantiating domains | Account Overview |
| `PARTIAL` | CRM only | Account Overview |
| `PARTIAL` | CRM + billing + support (incomplete) | Account Context |
| `READY` | Required domains satisfied | Account 360 |

Implementation: `packages/context-contracts/src/projection-coverage-contract.ts`, Projection Engine `evaluateWorkbenchProjectionCoverage`, Workbench assembler `projectionCoverage` field.

## Separation from route read slices

`ACCOUNT_360_REQUIREMENTS` in the Workbench route assembler describes **which SQL/binding slices to fetch in parallel** when tools exist. It does **not** decide whether the tenant may claim “Account 360”. That decision is always the coverage contract.
