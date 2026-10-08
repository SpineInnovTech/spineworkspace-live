# Lane 4: Operator Re-run and Runtime Certification (P0.6)

**Execution Date:** 2026-10-08  
**Certification SHA:** `cce0337ca12feca9334988c4444470ad853e8db1`  
**Status:** **Local gates PASS; Live runtime proof PENDING**

## Executive Summary

The P0.6 operator certification harness has been located and executed. **All local certification gates pass (24/24)**, deploy readiness is confirmed (8/8 bindings), and the system is flagged as **ready_for_live_harness: true**. However, the platform **does not move to production** until:

1. **Host connections reported** via authorized discovery
2. **One live account trace exists** with full C01-C14 certification lineage

## Harness Location and Execution

### Primary Harness Scripts
- **Main certification runner**: `scripts/p0-6-operator-certification-run.mjs`
- **Operator runbook**: `scripts/p0-6-operator-runbook.mjs`
- **Live trace recorder**: `scripts/p0-6-record-live-trace.mjs`
- **C14 harness**: `scripts/p0-6-c14-harness.mjs`

### Execution Results (2026-10-08T05:47:40.457Z)

| Phase | Status | Exit Code | Key Findings |
|-------|--------|-----------|--------------|
| **operator-env** | ⚠️ WARNING | 2 | Missing `INFISICAL_TOKEN`; `CLOUDFLARE_API_TOKEN` present; ready for live D1 query |
| **local-certification** | ✅ PASS | 0 | **24/24 gates pass**; release SHA `cce0337ca` |
| **deploy-readiness** | ✅ PASS | 0 | **8/8 bindings pass**; ready for deploy attempt |
| **preflight-validate** | ✅ PASS | 0 | Populated; no missing fields |
| **preflight-blockers** | ✅ PASS | 0 | **ready_for_live_harness: true** |
| **live-harness-bundle** | 🔄 READY | — | Awaiting live execution |
| **release-readiness-audit** | 🔄 PENDING | — | Awaiting production proof |

## Production Proven Blockers (from local-certification phase)

1. **Customer Zero tenant + authorized CRM/support/communication providers not frozen**
2. **Live trace lineage C05–C08 not yet captured**

## Operator Actions Required for Runtime Proof

Per the harness output, the following operator steps remain:

```bash
# Step 1: Host estate discovery (preferred path)
node scripts/discover-host-estate.mjs --reports

# Step 2: Authorized source plane
node scripts/p0-6-authorized-source-plane.mjs

# Step 3: Ecosystem freeze candidates
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json

# Step 4: One Access confirmation
# One Access: confirm host/managed binding ids → confirmed_by_one_access=true

# Step 5: Preflight apply
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access

# Step 6: Live harness execution
node scripts/p0-6-c01-multi-source-harness.mjs
node scripts/p0-6-g42-host-install-harness.mjs
node scripts/p0-6-c14-harness.mjs

# Step 7: Record live trace
node scripts/p0-6-record-live-trace.mjs --cert C01|C10|C14 --from <filled.json>

# Step 8: Re-run certification
node scripts/p0-6-operator-certification-run.mjs
```

## CRM Authorization Path

The preflight-blockers phase identified eligible providers for Customer Zero authorization:

**Priority P0 Action**: Authorize CRM via host discovery (preferred) or managed binding

**Eligible Providers**:
- **apollo** (5 connection ID candidates in registry)
- **pipedrive-openapi** (4 connection ID candidates in registry)

**Authorization Paths** (in order of preference):
1. **Path B (Host)**: Host-connected discovery via Devin → Pipedrive OAuth → freeze
2. **Path M (Managed)**: Managed provider OAuth + ConnectionBinding
3. **Path A (Exceptional)**: IW-native Nango/D1 (only if host+managed cannot supply)

## Missing Environment Variables

**INFISICAL_TOKEN**: Required for vault/secrets phase; present check failed but does not block local gate execution. Required for production operator workflows.

## Boundary Conditions

**What the harness validates**:
- Local code/configuration gates (24/24 pass)
- Deployment binding readiness (8/8 pass)
- Preflight freeze population
- System readiness for live execution

**What the harness does NOT do**:
- JWT mint or live session creation
- Live data ingest from authorized providers
- Automatic freeze field writes
- Production deployment

## Cross-References

- **Release control pin**: [`docs/evidence/2026-10-02/RELEASE-CONTROL-VIEW-58e3cb394.md`](../../../docs/evidence/2026-10-02/RELEASE-CONTROL-VIEW-58e3cb394.md)
- **Test lane certification**: [`docs/evidence/2026-10-07/test-lane-certification-status.md`](../../../docs/evidence/2026-10-07/test-lane-certification-status.md)
- **T3 C14 runtime**: [`docs/evidence/2026-10-07/t3-c14-runtime-observed.md`](../../../docs/evidence/2026-10-07/t3-c14-runtime-observed.md)
- **Traceability map**: [`docs/TRACEABILITY.md`](../../../docs/TRACEABILITY.md)
- **Gap register G-22**: [`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../../../docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md#g-22--effectiveconfig-not-loaded-at-worker-boot--verified-2026-10-08)

## Verification Status

| Requirement | Status |
|-------------|--------|
| Harness located | ✅ Complete |
| Harness executed | ✅ Complete |
| Local gates pass | ✅ Complete (24/24) |
| Host connections reported | ❌ **PENDING** |
| Live account trace exists | ❌ **PENDING** |

## Lane 4 Disposition

**Lane 4: Partially Complete**

- ✅ Task 4.1: Operator certification harness and runbook located
- ✅ Task 4.2: Certification executed; system ready for live execution
- ✅ Task 4.3: Runtime certification evidence documented (this file)

**Production Gate Status**: **BLOCKED**

Platform does not move to production until:
1. Host-connected discovery reports authorized CRM/support/communication providers
2. Live account trace with C01-C14 certification lineage is captured and archived

**Recommended Next Step**: Execute host estate discovery with authenticated Pipedrive connection, then run live C01/C14 harnesses against `tenant-demo-uat-acme` with full trace recording.

---

**Document Owner**: SpineWorkspace Architecture Remediation  
**Last Updated**: 2026-10-08  
**Proof**: Lane 4 execution logs in `/tmp/p0-6-cert-output.json` (terminal 606186/606187)
