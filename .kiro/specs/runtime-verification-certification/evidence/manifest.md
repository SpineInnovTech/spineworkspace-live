# Runtime Verification & Certification — Evidence Manifest

**Date:** 2026-09-14
**Branch:** `spec/runtime-canon-conformance`

## Evidence Files

| File | Source | Content |
|------|--------|---------|
| live-phase-b-identity.md | Phase B live | Header-override identity isolation |
| live-phase-deor-ingestion.md | Phase D/E/O/R live | Normalization, promotion, D1, gateway |
| live-phase-ghijklm.md | Phase G/M live | Governance chain, tenant isolation |
| live-phase-st.md | Phase S/T live | Failure matrix + continuity boundary |
| live-omniroute-probes.md | Phase 1 live | 6 OmniRoute live invariants |
| phase-0-baseline.md | Phase 0 static | 13 gates + 12 canon scans |
| repair-pass-f000-f004.md | Repair phase | Citations + repairs F-000..F-004 |
| conformance-matrix.md | This session | Full conformance + certification matrix |
| manifest.md | This session | This file |

## Live Test Infrastructure

- Service mesh: scripts/local-dev-mesh.sh — 9 services shared state
- Tenant C0: tenant-iw-customer-zero / test+c0@spineworkspace.com / TestPass123!
- Tenant Acme: tenant-acme-corp / bob@acme-corp.example / BobPass456!
- Gateway secret: local-dev-gateway-assertion-2026
- Service secret: local-dev-service-secret-2026

## How to Reproduce

```bash
# 1. Start the mesh
scripts/local-dev-mesh.sh up

# 2. Run static suite (no network)
cd services/conformance && pnpm test

# 3. Run live suite (needs mesh)
CONFORMANCE_LIVE=1 pnpm test

# 4. Run property tests
pnpm vitest run src/invariants.test.ts
```
