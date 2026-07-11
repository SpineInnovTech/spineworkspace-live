# Canonical Deployment Status

**Status**: Canonical services deployed and named correctly; critical implementation gaps identified  
**Date**: 2026-07-11

---

## Deployed Canonical Services (12/18)

✓ `integratewise-continuity`  
✓ `integratewise-hermes`  
✓ `integratewise-knowledge`  
✓ `integratewise-store`  
✓ `integratewise-workflow`  
✓ `integratewise-webhook-ingress`  
✓ `integratewise-mcp-connector`  
✓ `integratewise-admin`  
✓ `integratewise-tenants`  
✓ `integratewise-billing`  
✓ `integratewise-normalizer`  
✓ `integratewise-loader`  

---

## Missing Canonical Services (6/18) — Implementation Required

| Service | Status | Fallback | Action Required |
|---|---|---|---|
| gateway | Not deployed as canonical | Legacy `gateway` + `integratewise-gateway` exist | Deploy canonical `integratewise-gateway` as primary route |
| telemetry | Staging only | `integratewise-telemetry-staging` | Deploy production telemetry |
| spine-writer | **MISSING** | `integratewise-pipeline` (wrong role) | Implement canonical spine-writer service |
| schema-synthesis | **MISSING** | None | Implement canonical schema-synthesis service |
| governance | **WRONG NAME** | `integratewise-govern` (off-by-one typo) | Rename or redeploy as `integratewise-governance` |
| huggingface-inference | **MISSING** | None | Implement huggingface-inference endpoint |

---

## Recommended Immediate Actions

1. **Route gateway traffic to `integratewise-gateway`** (canonical)
2. **Rename `integratewise-govern` → `integratewise-governance`** OR deploy new correct service
3. **Deploy production telemetry** (copy from staging)
4. **Document or implement**:
   - `spine-writer` (Spine write path)
   - `schema-synthesis` (Schema AI)
   - `huggingface-inference` (Inference endpoint)

---

## Traffic Migration

Once canonical services are complete:

1. Inspect all routes and custom domains on Cloudflare
2. Identify which legacy Workers are receiving external traffic
3. Migrate routes to canonical `integratewise-*` variants
4. Update service bindings to point to canonical targets
5. Monitor and confirm no errors during migration
6. Delete historical Workers after confirming zero traffic

---

## Blockers for Customer Zero Activation

The 12 deployed canonical services support basic product flow, but:

- **Without spine-writer**: Entity mutations cannot write to canonical Spine (pipeline may substitute but is legacy role)
- **Without governance**: Approval chains and policy decisions are blocked
- **Without schema-synthesis**: Schema inference is unavailable
- **Without huggingface-inference**: AI inference calls will fail

**Customer Zero activation can proceed with the 12 deployed services, but full feature parity requires the 6 missing services.**

