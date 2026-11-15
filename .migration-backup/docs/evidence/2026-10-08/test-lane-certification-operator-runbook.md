# TEST Lane Certification — Operator Runbook

**Date:** 2026-10-08  
**Certification SHA:** `cce0337ca12feca9334988c4444470ad853e8db1`  
**Overall Status:** **BLOCKED ON OPERATOR CREDENTIALS**

## Executive Summary

TEST lane certification requires three tiers to reach GO status:
- **T1 API/UAT**: Live dry-run against gateway-test with valid auth
- **T2 Workbench E2E**: Neon readback + Playwright browser proof  
- **T3 P0.6 C14**: Live harness execution on test estate

**Current State**: All infrastructure is deployed and ready, but execution is blocked on:
1. Valid Descope session token (UAT_BEARER) OR DEMO_AUTH_SECRET sync
2. TEST Neon DATABASE_URL configuration
3. Live provider connections for C14 harness

## Prerequisites Verification

### ✅ Infrastructure Ready
- Gateway-test deployed: `5d8509f1-ed3b-43e2-b54b-5e4214ed8a1e`
- Workbench-test deployed: `a11dd023-3551-478d-9d06-3877d2f289db`
- Demo tenant seeded in test D1
- Local gates: 24/24 PASS
- Deploy readiness: 8/8 bindings PASS

### ❌ Operator Credentials Blocked
- `UAT_BEARER`: Not set (requires Descope session mint)
- `DEMO_AUTH_SECRET`: Not aligned with gateway-test worker secret
- `DATABASE_URL`: Not set for test Neon database
- `DESCOPE_MANAGEMENT_KEY`: Needs rotation in Infisical (per t1-uat-pass.md)

## T1: API/UAT Certification

**Goal**: Execute live dry-run against gateway-test with valid auth, confirm no 503 PROJECTION_AUTHORITY_UNAVAILABLE

### Blocker Analysis
The dry-run script (`scripts/uat/dry-run-demo-tenant.ts`) needs ONE of:
1. `UAT_BEARER` (Descope session JWT for P3KIm project)
2. `DEMO_AUTH_SECRET` (demo harness token matching gateway-test worker)
3. `--no-auth` (only captures 401s, insufficient for certification)

### Option A: UAT_BEARER (Recommended)
```bash
# Step 1: Rotate DESCOPE_MANAGEMENT_KEY in Infisical (iw-providers vault)
# Manual action in Descope console + Infisical UI required

# Step 2: Verify P3KIm project ID on gateway-test
wrangler secret list --env test --name gateway

# Step 3: Mint test user session
# Use scripts/uat/run-dry-run-with-descope-otp.ts OR manual Descope API call
# Export: UAT_BEARER=<jwt>

# Step 4: Execute dry-run
UAT_BEARER=<jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts \
  --gateway-url https://gateway.test.spineworkspace.com \
  --persona demo

# Step 5: Verify mandatory steps PASS
# Check output JSON: all mandatory steps should be PASS, not BLOCKED/FAIL

# Step 6: Update evidence
# Archive output to docs/evidence/2026-10-08/t1-dry-run-<timestamp>.json
# Update t1-uat-pass.md tier posture from NO-GO to GO
```

### Option B: DEMO_AUTH_SECRET (Alternative)
```bash
# Step 1: Get worker secret from gateway-test
wrangler secret list --env test --name gateway | grep DEMO_AUTH_SECRET

# Step 2: Set local env var to match
export DEMO_AUTH_SECRET=<worker-secret-value>

# Step 3: Execute dry-run
DEMO_AUTH_SECRET=<secret> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts \
  --gateway-url https://gateway.test.spineworkspace.com \
  --persona demo

# Step 4-6: Same as Option A
```

### Success Criteria
- All mandatory dry-run steps: PASS
- No 503 PROJECTION_AUTHORITY_UNAVAILABLE errors
- Session context resolves correctly
- Work surfaces return 200 with content
- Output archived to docs/evidence/2026-10-08/

## T2: Workbench E2E Certification

**Goal**: Verify Neon readback and browser E2E flow

### Blocker Analysis
T2 requires:
1. `DATABASE_URL` pointing to test Neon database
2. Mock gateway running (or live gateway-test)
3. Playwright/IronBee execution against workbench

### Execution Steps
```bash
# Step 1: Get test Neon DATABASE_URL
# From Neon console or Infisical vault
export DATABASE_URL=<neon-test-connection-string>

# Step 2: Run full-stack wiring probes
pnpm run check:customer-zero-local-proofs
# Archive output to docs/evidence/2026-10-08/t2-neon-readback-<timestamp>.log

# Step 3: Start mock gateway (if not using live gateway-test)
# OR set IW_GATEWAY_URL=https://gateway.test.spineworkspace.com

# Step 4: Execute Playwright tests
# Using IronBee browser tools against workbench-test URL
# Verify: /workspace/work/tickets, /workspace/work/accounts, /workspace/home

# Step 5: Update evidence
# Archive Playwright results to docs/evidence/2026-10-08/t2-playwright-<timestamp>
# Update t2-workbench-e2e-pass.md tier posture from NO-GO to GO
# Update FULL-STACK-WIRING-LEDGER.md WB-* rows to "Demonstrated"
```

### Success Criteria
- Neon readback succeeds for all domain tables
- Workbench routes load without 404/403
- Projection contracts assemble correctly
- Browser screenshots show rendered content
- No console errors in production build

## T3: P0.6 C14 Runtime Certification

**Goal**: Execute live C14 harness on test estate with provider connections

### Blocker Analysis
T3 requires:
1. Live provider connections (Pipedrive, Apollo, or authorized alternatives)
2. Test tenant with real account data
3. C01-C14 harness execution with trace capture

### Execution Steps
```bash
# Step 1: Verify preflight freeze
cat docs/evidence/2026-10-08/P0-6-TEST-PREFLIGHT-FREEZE.yaml
# Confirm gateway revision matches current deployment

# Step 2: Execute host discovery (if available)
node scripts/discover-host-estate.mjs --reports

# Step 3: Run C14 harness against test estate
node scripts/p0-6-c14-harness.mjs \
  --tenant tenant-demo-uat-acme \
  --account demo-uat-acme-acct-northwind

# Step 4: Record live trace
node scripts/p0-6-record-live-trace.mjs \
  --cert C14 \
  --from <harness-output.json>

# Step 5: Update evidence
# Archive trace to docs/evidence/2026-10-08/t3-c14-live-trace-<timestamp>.json
# Update t3-c14-runtime-observed.md tier posture from NO-GO to RUNTIME OBSERVED
```

### Success Criteria
- Live provider connections established
- C14 checklist items execute successfully
- Account lineage C01-C14 captured with evidence
- Trace shows real provider data flowing through system
- No authorization or permission errors

## Final Certification Update

Once all three tiers reach GO/RUNTIME OBSERVED:

```bash
# Step 1: Update test-lane-certification-status.md
# Change overall status from NO-GO to GO
# Update each tier section with final evidence references

# Step 2: Update TRACEABILITY.md
# Promote relevant rows from "In progress" to "Release-ready"
# Add evidence pointers to T1/T2/T3 artifacts

# Step 3: Update CHANGELOG.md
# Add TEST lane certification completion entry
# Reference all three tier evidence files

# Step 4: Commit evidence
git add docs/evidence/2026-10-08/
git commit -m "TEST lane certification: T1 GO, T2 GO, T3 RUNTIME OBSERVED"
```

## Boundary Conditions

**What This Certifies**:
- TEST environment runtime behavior
- Gateway → Workbench → Projection → Neon full-stack flow
- Provider integration capability on test estate
- Operator procedures and runbooks

**What This Does NOT Certify**:
- Production deployment readiness (separate gate)
- Customer Zero tenant on production
- Live customer data handling
- Production provider OAuth flows

**Next Gate After TEST Certification**:
- Staging lane validation (if applicable)
- Production go-live checklist
- Customer Zero production freeze
- Live host discovery with authorized providers

## Cross-References

- **T1 Evidence**: `docs/evidence/2026-10-07/t1-uat-pass.md`
- **T2 Evidence**: `docs/evidence/2026-10-07/t2-workbench-e2e-pass.md`
- **T3 Evidence**: `docs/evidence/2026-10-07/t3-c14-runtime-observed.md`
- **Certification Status**: `docs/evidence/2026-10-07/test-lane-certification-status.md`
- **Operator Certification**: `docs/evidence/2026-10-08/lane-4-operator-certification-runtime-status.md`
- **Traceability Map**: `docs/TRACEABILITY.md`

---

**Document Owner**: TEST Lane Certification  
**Created**: 2026-10-08  
**Status**: Operator manual intervention required for T1/T2/T3 execution
