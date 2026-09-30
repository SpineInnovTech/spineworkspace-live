# Seed Fixture — Sanitized Customer Zero Account Scenario

**Date:** 2026-09-15
**Status:** Applied on verification branch `br-sweet-breeze-abqpsykt` only.

## Neon-side seed (branch verification)

| Row                             | Value                                                                                            | Purpose                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `tenant_spine_config.tenant_id` | `iw-customer-zero`                                                                               | FK dependency for `spine.account`; domains `{CSM,SALES,FINANCE,SUPPORT,PRODUCT}` |
| `spine.account`                 | `account_id=00000000-0000-4000-8000-0000000000a1`, `account_name='Acme Demo'`, `status='ACTIVE'` | Canonical account anchor; sanitized — no real customer identifiers               |

Verified: `SELECT` returned the row; FK chain `account → tenant_spine_config`
and `tenant_id='iw-customer-zero'` resolve against `platform.tenants`.

## Runtime seed (D1 — required at cert time, NOT yet applied)

The live KPI-evaluation path reads account context via
`GET /api/v1/pipeline/entities` → `CACHE_DB` (`spineworkspace-spine-test` on
test env) — domain-partitioned `{domain}_data` tables. The scenario below
seeds there through service endpoints at cert time (requires operator
session); it is intentionally NOT pre-baked into Neon.

| Domain signal                        | D1 table                            | Fixture                                   |
| ------------------------------------ | ----------------------------------- | ----------------------------------------- |
| Account                              | `grow_data` (`type='account'`)      | Acme Demo / `acct_demo_001`               |
| Commercial — renewal in 31 days      | `grow_data` (`type='renewal'`)      | renewal_date = now()+31d                  |
| Support — 2 high-severity open cases | `grow_data` (`type='ticket'`)       | 2 rows, severity=high, status=open        |
| Finance — 2 overdue invoices         | `cross_data` (`type='invoice'`)     | 2 rows, due_at in past, unpaid            |
| Work — 2 overdue commitments         | `decide_data` (`type='commitment'`) | 2 rows, due_at in past, pending           |
| Product — usage trend stale          | `run_data` (`type='ops_metric'`)    | stale/absent — exercises `unmet` coverage |

Expected evaluation outcome: renewal-readiness KPI `at_risk` → exactly one
canonical signal → exactly one linked Work → Account 360 renders
partial/context-aware evidence (4 domains met+current, product unmet/stale).
