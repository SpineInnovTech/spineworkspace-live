# T2 Neon Continuity Write Test — Foreign Key Fix

**Date**: 2026-10-08  
**Status**: ✅ RESOLVED  
**Evidence**: Commit `2355636ae`  

## Problem

Test `services/pipeline/src/e2e/continuity-write-live.integration.test.ts` was failing with:
```
AssertionError: expected +0 to be 1
```

After executing `handleExecutionOutcome`, the SELECT query for the inserted `continuity_run` returned 0 rows.

## Root Cause

The `spine.continuity_runs` table has two foreign key constraints (from `sql-migrations/097_customer_zero_account_loop_minimal.sql`):

1. **tenant_id** → `platform.tenants(id)`:
   - Test used `"tenant-a"` (default from `FULL_STACK_WIRING_TENANT_ID`)
   - Database only has `"iw-customer-zero"`

2. **work_id** → `spine.work_records(work_id)`:
   - Test used fixed `"wrk_live_probe"` 
   - No matching work record existed

The `ContinuityRunCanonicalWriter.write()` caught the FK violation and returned `{ success: false }`, but `handleExecutionOutcome` only calls `writeQuarantine` (skipped when D1 not configured) and doesn't throw, so the test continued and expected to find the row.

## Database State Verification

```sql
-- Tenants
SELECT id, name FROM platform.tenants;
        id        |     name      
------------------+---------------
 iw-customer-zero | Customer Zero
(1 row)

-- Work Records
SELECT work_id, title FROM spine.work_records LIMIT 5;
                                 work_id                                  |                      title                      
--------------------------------------------------------------------------+-------------------------------------------------
 signal-work:iw-customer-zero:iw-customer-zero:account:acct_demo_001:... | Payment risk: account:acct_demo_001
 ...
 wrk-renewal-review-001                                                  | Renewal review: Acme Demo (acct_demo_001)
(5 rows)
```

## Solution

Updated test to:
1. Use `"iw-customer-zero"` as default tenant (matches actual DB)
2. Generate unique `work_id` per test run (`wrk_live_probe_${Date.now()}`)
3. **Insert work record before continuity run** to satisfy FK constraint:
   ```sql
   INSERT INTO spine.work_records (id, work_id, tenant_id, ...)
   VALUES (uuid, work_id, tenant_id, ...)
   ON CONFLICT (work_id) DO NOTHING
   ```

## Verification

```bash
export DATABASE_URL="$(infisical secrets get DATABASE_URL \
  --projectId=6b21acb7-79c9-48bf-82e7-bf1a4dc9c031 \
  --env=prod --path / --plain --silent 2>/dev/null | tail -1)"

pnpm --filter ./services/pipeline test \
  src/e2e/continuity-write-live.integration.test.ts
```

**Result**: ✅ 1/1 pass

```
✓ src/e2e/continuity-write-live.integration.test.ts (1 test) 1326ms
  ✓ Live Neon continuity write (DATABASE_URL) > writes a ContinuityRun...
```

## Impact on TEST Lane Certification

- **T2-G3 (Neon readback)**: Now unblocked — can run live continuity write probe
- **T2 Overall**: Still requires Playwright/IronBee verification on test workbench
- **Dependencies**: T1 (UAT_BEARER) remains blocked for full E2E dry-run

## Next Steps

1. ✅ T2-G3 Neon write/read — PROVEN
2. ⏳ T2-G4 Playwright/IronBee on test workbench UI
3. ⏳ T1 UAT dry-run (blocked on UAT_BEARER or DEMO_AUTH_SECRET)
4. ⏳ T3 C14 harness (blocked on T1+T2 completion)

## Trace

- **Path**: TEST-T2 → SPINE-MEM → Neon spine.continuity_runs
- **Commit**: `2355636ae`
- **Evidence**: This file
