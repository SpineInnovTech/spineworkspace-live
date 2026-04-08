# Data Flow: Loader → 8 Stages → Normalizer → Spine (and Context UI)

> Verification of the two data paths: **(1)** for tools (Spine), **(2)** with context linking to Context UI / Knowledge.

---

## 1. Flow for tools: Loader → 8 stages → Normalizer → Spine

**Intent:** Structured data from connectors/webhooks is processed through an 8-stage pipeline and written to **Spine**. Tools (and Entity 360, L2) read from Spine only; they do not access the pipeline directly.

### Path A — Queue (primary production path)

| Step | Component                                | What happens                                                                                                                                                                                                                                                                                                                         |
| ---- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | **Loader** (webhook or manual ingestion) | Receives payload; sends to **PIPELINE_QUEUE** with `stage: 'analyze'`, `tenant_id`, `source`, `payload`, `metadata`. No 8-stage run in Loader here.                                                                                                                                                                                  |
| 2    | **Pipeline worker**                      | Consumes from PIPELINE_QUEUE; delegates to **Normalizer** queue handler (`normalizerWorker.queue`).                                                                                                                                                                                                                                  |
| 3    | **Normalizer** (queue)                   | Runs **8 stages** in sequence: **analyze** → **classify** → **filter** → **refine** → **extract** → **validate** → **sanity** → **sectorize**. Each stage advances by re-sending to PIPELINE_QUEUE with next stage until sectorize.                                                                                                  |
| 4    | **sectorize()** (Normalizer)             | Builds entity payload; calls **SPINE** binding `POST https://spine/v1/spine/{entity_type}` with `tenant_id`, `entities`, `trace_id` (primary path; legacy `/api/write` compatibility remains). Writes to Spine (Supabase). Optionally: Entity 360 refresh, Python Intelligence, SIGNAL_QUEUE, INTELLIGENCE_QUEUE, ACCELERATOR_QUEUE. |
| 5    | **Spine**                                | Data is in Spine; **tools** (MCP, BFF, Entity 360) read via Gateway/BFF or Spine APIs — AI/tools never access Spine directly; they get related data via Cloudflare (APIs/MCP).                                                                                                                                                       |

**Code refs:**

- Loader: `services/loader/src/index.ts` (webhook/handleManualIngestion → `PIPELINE_QUEUE.send`).
- Pipeline: `services/pipeline/src/index.ts` (forwards queue to normalizer).
- Normalizer: `services/normalizer/src/index.ts` (queue consumer, `processStage`, `sectorize` → `env.SPINE.fetch`).

### Path B — HTTP pipeline (Loader 8 stages + Normalizer HTTP)

| Step | Component                                          | What happens                                                                                                                                                                                                                                                                                                             |
| ---- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | **Caller** (e.g. connector-sync or processWebhook) | Calls **processIncoming()** from `services/loader/src/pipeline.ts` with entity type, raw data, tenant, source.                                                                                                                                                                                                           |
| 2    | **Loader** (pipeline.ts)                           | Runs **run8StagePipeline()** (8 stages in **pipeline-stages.ts**): S1 Analyzer, S2 Classifier, S3 Filter, S4 Refiner, S5 Extractor, S6 Validator, S7 Split Router, S8 Writers. Returns enriched envelope.                                                                                                                |
| 3    | **Loader** (pipeline.ts)                           | If write_plan.spine, calls **Normalizer HTTP** `POST ${normalizerUrl}/v1/normalize` with `raw_data`, metadata.                                                                                                                                                                                                           |
| 4    | **Normalizer** (HTTP)                              | **Note:** The current Normalizer worker only exposes `/health` and a queue consumer; it does **not** expose `POST /v1/normalize`. So this path is only valid if NORMALIZER_URL points to a service that does expose `/v1/normalize` and that service uses the `normalize()` function from `normalizer/src/normalize.ts`. |
| 5    | **Loader** (pipeline.ts)                           | On success, stores to **Store (Spine)** via `POST ${storeUrl}/v1/spine/${entity_type}`.                                                                                                                                                                                                                                  |

**Code refs:**

- Loader 8 stages: `services/loader/src/pipeline-stages.ts` (`run8StagePipeline`, S1–S8).
- Loader pipeline: `services/loader/src/pipeline.ts` (`processIncoming` → run8StagePipeline → fetch normalizerUrl `/v1/normalize` → fetch storeUrl `/v1/spine/...`).

**Summary (flow for tools):** The **queue path** is fully wired: Loader → PIPELINE_QUEUE → Normalizer 8 stages → sectorize → Spine. The **HTTP path** (Loader 8 stages → Normalizer HTTP → Store) depends on a Normalizer (or other) service exposing `POST /v1/normalize`; the Normalizer worker in this repo does not expose that route.

---

## 2. Flow with context linking: Loader → 8 stages → Normalizer + Context Linking → Spine + Context UI

**Intent:** Same pipeline, but in addition to Spine, **context** (unstructured / graph) is linked and sent to **Knowledge** so it appears in **Context UI** / IQ Hub (and can be exposed to AI via MCP).

### Where context linking is implemented

**Normalizer Accelerator (NA5 — Spine Publisher):**  
`services/normalizer/src/normalizer-accelerator.ts` — **stageNA5_SpinePublisher** does both:

1. **Truth (Spine):** `POST ${spineUrl}/v1/spine/${entity_type}` with canonical data.
2. **Context (Knowledge):** `POST ${knowledgeUrl}/knowledge/ingest` with `tenant_id`, `entity_type`, `entity_id` (linkage key), `source_type`, `source_name`, and `content` (e.g. `original_payload`, `extracted_graph`, `lineage`). That ingest feeds **Knowledge** (chunks, embeddings) and thus **Context UI** / IQ Hub.

**When NA5 runs:** Only when **normalize()** is called from `services/normalizer/src/normalize.ts`. That flow is: validate → **runNormalizerAccelerator** (NA0–NA5) → dedup/version → return. So **context linking to Context UI** happens only on the path that goes through **normalize()**, not through the Normalizer **queue** path (sectorize in index.ts does not call Knowledge or runNormalizerAccelerator).

### Path with context linking (conceptual)

| Step | Component                    | What happens                                                                                                                                                                         |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | **Loader** (8 stages)        | Same as Path B above: run8StagePipeline (S1–S8) in loader.                                                                                                                           |
| 2    | **Normalizer** (normalize()) | Some service that exposes `POST /v1/normalize` (or equivalent) calls **normalize()** from `normalize.ts` with entity type, raw data, and context.                                    |
| 3    | **runNormalizerAccelerator** | NA0–NA5 run; **NA5** does Spine publish **and** Knowledge ingest (context linking).                                                                                                  |
| 4    | **Spine**                    | Structured data in Spine (for tools).                                                                                                                                                |
| 5    | **Knowledge**                | Ingested content with entity_type/entity_id linkage → chunks/embeddings → **Context UI** / IQ Hub. AI can access this space via MCP/Cloudflare only (no direct Spine/memory access). |

**Gap:** The **Normalizer queue path** (sectorize in `normalizer/src/index.ts`) writes **only to Spine**; it does **not** call Knowledge or runNormalizerAccelerator. So today, **context linking to Context UI** is only present when the **normalize()** path is used (e.g. a service that exposes `/v1/normalize` and calls `normalize()`). The queue-based path does not yet push to Knowledge/Context UI.

---

## 3. Summary table

| Flow                     | Loader                                             | Normalizer                                            | Spine                                 | Context UI / Knowledge                    |
| ------------------------ | -------------------------------------------------- | ----------------------------------------------------- | ------------------------------------- | ----------------------------------------- |
| **For tools (queue)**    | Sends to PIPELINE_QUEUE (no 8-stage run in Loader) | 8 stages (analyze→…→sectorize) → sectorize()          | ✅ Written via SPINE binding          | ❌ sectorize() does not call Knowledge    |
| **For tools (HTTP)**     | 8 stages (run8StagePipeline) → POST /v1/normalize  | Must expose /v1/normalize and return canonical result | ✅ Loader then POST storeUrl/v1/spine | Depends on Normalizer implementation      |
| **With context linking** | 8 stages (run8StagePipeline) or equivalent         | **normalize()** → runNormalizerAccelerator → NA5      | ✅ NA5 writes to Spine                | ✅ NA5 POST knowledge/ingest → Context UI |

**Recommendation:** To have both “Spine for tools” and “Context linking → Context UI” on the **queue** path, the Normalizer’s **sectorize()** could optionally call Knowledge ingest (or enqueue to KNOWLEDGE_QUEUE) with the same linkage contract (tenant_id, entity_type, entity_id, content), or the queue payload could be passed through a path that eventually calls **normalize()** so that NA5 runs.

---

## References

- **Spine flow diagram:** [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md)
- **Ingest path (hardening):** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §3
- **No-Hallucination / Context UI:** `public/NO_HALLUCINATION_LIBRARY.md` — Context UI / IQ Hub must be accessible to AI via MCP (access only, no direct Spine).
