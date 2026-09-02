<!-- DOCUMENT CLASS: DEVELOPMENT | SOURCE: 27_RECONCILIATION_CONTINUITY.md -->

# Reconciliation & Operational Continuity

## Core rule

> Execution is not completion until actual business state is reconciled.

## Lifecycle

```text
Intent
→ Execution
→ Provider Receipt
→ Actual External State
→ Re-ingestion
→ Comparison
→ Reconciliation
→ Outcome
→ Continuity Update
```

## Reconciliation states

```text
Confirmed
Failed
Unknown
Divergent
Partially Complete
Pending Reconciliation
```

## Unknown-result rule

Do not automatically retry consequential mutation when the external state is unknown.

First reconcile.

## Continuity update

After reconciliation:

- update Work;
- update entity state;
- update relationships if applicable;
- refresh projections;
- refresh Twin context;
- capture evidence;
- create memory candidate if material.

## Knowledge evolution

```text
Reconciled Outcome
→ Interpretation
→ Triage
→ Governed Promotion
→ Organizational Memory
→ Future Context
```
