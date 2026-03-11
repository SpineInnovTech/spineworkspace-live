# Loader → Normalizer → Spine Verification (Step 4)

> **Purpose:** Verify one end-to-end path from connector/file ingest through the Spine Schema Based Loader, Normalizer, and Spine write. Ensures field activation and that observations update `spine_schema_registry`.  
> **Ref:** [ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md](ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md) Step 4.

---

## 1. Path overview

| Stage | Component | What happens |
|-------|-----------|--------------|
| 1 | **Spine Schema Based Connector** | Ingest from CRM/ERP/support or file upload. |
| 2 | **Spine Schema Based Loader** | 8-stage pipeline in `services/loader` (Analyzer → Classifier → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer). Uses `CANONICAL_FIELDS` from [SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md). |
| 3 | **Spine Schema Based Normalizer** | Normalizer maps raw → canonical; then either (A) Loader calls **Store** at `STORE_URL/v1/spine/{entity_type}`, or (B) Normalizer (sectorize) calls **spine-v2** at `/api/write`. |
| 4 | **Spine** | spine-v2 writes to `entities` (tenant_id, entity_type, source, source_id, data). On write, spine-v2 can call `record_spine_field_observation` so pipeline data updates `spine_schema_registry`. |
| 5 | **Spine UI** | Workspace/Entity 360 read from Spine only. |

**Two write paths:**

- **Loader path:** Loader → Normalizer HTTP → Loader calls `STORE_URL/v1/spine/{entity_type}` (Store service). Store may proxy to spine-v2 or write to domain tables; ensure it eventually aligns to Spine and, if desired, records observations.
- **Normalizer path:** Normalizer (sectorize) → `env.SPINE.fetch('/api/write')` → spine-v2. spine-v2 writes to `entities` and (as implemented) records field observations to `spine_schema_registry` for each written entity’s `data` keys.

---

## 2. Pre-requisites

- [ ] Migrations 035, 037, 051, 053 applied on Supabase.
- [ ] `record_spine_field_observation` and `compute_spine_completeness` exist and accept `TEXT` tenant_id.
- [ ] Workflow (BFF) deployed so `POST /api/v1/workspace/initialize-spine` is available.
- [ ] Loader and Normalizer deployed; Loader has `NORMALIZER_URL` and `STORE_URL` (or Normalizer has SPINE binding to spine-v2).
- [ ] spine-v2 deployed and bound from Normalizer (for `/api/write` path); spine-v2 has Supabase so it can call `record_spine_field_observation`.

---

## 3. What to verify

### 3.1 Pipeline flow

1. **Trigger ingest:** Use one connector (e.g. HubSpot deals) or a file ingest that produces one entity type.
2. **Loader:** Confirm 8-stage pipeline runs (logs: "Running 8-Stage Ingestion Pipeline", no duplicate skip).
3. **Normalizer:** Confirm Normalizer returns 200 and `success: true`, with `entity_type`, `entity_id`, `canonical_record`.
4. **Spine write:**  
   - If using **spine-v2** path: Check spine-v2 `/api/write` is called and returns 200; `entities` table has a new row for tenant + source + source_id.  
   - If using **Store** path: Check Store service returns 200 and that it writes to Spine (entities or domain tables) as per your wiring.

### 3.2 Field activation (P1/P2, ENRICH/SIGNAL)

- **P1/P2:** Priority comes from `spine_expected_fields` and domain config. After observations are recorded, `compute_spine_completeness` can score entities; expected fields are in migrations 037 / 051.
- **ENRICH/SIGNAL:** Enrichment and signals are downstream (THINK, L2). For Step 4, confirming that **observations** are recorded is enough; ENRICH/SIGNAL wiring is Step 7/8.

### 3.3 Observations update `spine_schema_registry`

- **Onboarding:** `initialize-spine` seeds observations for domain + connector (priority fields + source). Check: `SELECT * FROM spine_schema_registry WHERE tenant_id = '<tenant>' ORDER BY last_seen_at DESC;`
- **Pipeline:** When spine-v2 (or Store) writes an entity, it should call `record_spine_field_observation` for each relevant field in the entity payload so that continuous ingestion updates the registry.
- **Check after one pipeline run:** Same query; you should see `last_seen_at` updated or new rows for the entity type and fields present in the written `entity.data`.

---

## 4. Checklist (Step 4)

| # | Check | How |
|---|--------|-----|
| 1 | Migrations applied | `SELECT routine_name FROM information_schema.routines WHERE routine_name = 'record_spine_field_observation';` |
| 2 | initialize-spine ran | Rows in `spine_schema_registry` for tenant (from onboarding). |
| 3 | One successful ingest | Trigger one connector or file ingest; no 5xx from Loader/Normalizer/Spine. |
| 4 | Entity in Spine | `SELECT * FROM entities WHERE tenant_id = '<id>' ORDER BY updated_at DESC LIMIT 5;` |
| 5 | Registry updated by pipeline | New or updated rows in `spine_schema_registry` for that tenant/entity_type after the run. |

---

## 5. Troubleshooting

- **Normalizer 422:** Payload rejected (validation). Check Normalizer logs and canonical mapping for that entity type.
- **Store / spine-v2 500:** Check Supabase connectivity and that `entities` table exists; if using RPC, that `record_spine_field_observation` exists and signature matches (TEXT tenant_id in 053).
- **No new registry rows:** Ensure the write path (spine-v2 or Store) actually calls `record_spine_field_observation` for the written entity’s fields; see spine-v2 implementation that records observations on `/api/write`.

---

**Next:** After Step 4 is green, proceed to Step 5 (cross-domain links).
