# UAT-0 Gate 3 — runtime revision ledger (2026-10-05 IST)

**Captured:** 2026-10-05 21:47:59 IST  
**Repo SHA (main tip / deploy source pin for this ledger):** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`  
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)  
**CF account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`  
**Method:** Cloudflare API via MCP `execute` (settings / versions / deployments / routes). **No secret values** in this evidence.

## Gate posture

| Gate | Status |
| --- | --- |
| Gate 1 | **UNPINNED** (no freeze YAML written) |
| Gate 2 | **VERIFIED** (prior evidence) |
| Gate 3 | **PARTIAL** — ledger rebuilt; dual SPINE + hermes name drift + intelligence live/wrangler skew |
| UAT-0 freeze | **NOT CREATED** |

## D1 (test spine)

| Field | Value |
| --- | --- |
| UUID | `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` |
| Cloudflare name | `integratewise-spine-test` |
| Wrangler alias (spine [env.test]) | `spineworkspace-spine-test` |
| Shared by | `spineworkspace-spine-test`, `integratewise-spine-test`, `gateway-test`, `context-fetch-test`, most test-lane workers |

**Canonical test (pipeline):** `7ed968b2-0383-4262-90dc-525c9ade4936` (`integratewise-canonical-spine-test`)  
**Prod contrast cache:** `ed1f534a-df1e-4783-8a74-8d6d70d067ff` (`integratewise-spine-cache`)  
**Prod spine worker D1:** `08d9f306-0f89-435a-8141-45097e3a0769` (`integratewise-spine-prod`)

## Dual SPINE drift — **PARTIAL**

| Worker | version_id | Bound from | Same D1? |
| --- | --- | --- | --- |
| `spineworkspace-spine-test` | `7536b0af-e6fc-4654-ac8c-8b037c44009e` | `context-fetch-test` SPINE | yes `a57dcbee-…` |
| `integratewise-spine-test` | `5892b2a9-7a5c-4e38-8428-030e61948cf3` | `gateway-test` SPINE | yes `a57dcbee-…` |

Both exist. Context-fetch test lane uses the canonical spineworkspace worker; gateway-test remains on the legacy integratewise worker.

## Test-lane workers (UAT surface)

| Script | Status | version_id | Last modified (IST) | Key bindings | Routes |
| --- | --- | --- | --- | --- | --- |
| `gateway-test` | **VERIFIED** | `abecdb56-737d-44c6-8a48-2025e4cce216` | 2026-10-05 21:30:37 IST | CONTEXT_FETCH→context-fetch-test; SPINE→integratewise-spine-test; PIPELINE→pipeline-test; HERMES→integratewise-hermes-test; INTELLIGENCE→intelligence-test; KNOWLEDGE→knowledge-test; MCP_CONNECTOR→mcp-connector-test; CONNECTOR→connector-test; D1:DB=a57dcbee…; assertion_secret_name=CONTEXT_FETCH_ASSERTION_SECRET_TEST | auth.test.integratewise.ai/* |
| `context-fetch-test` | **VERIFIED** | `8b3cf339-c2ab-4176-90b1-0514d04a5d44` | 2026-10-05 21:29:28 IST | SPINE→spineworkspace-spine-test; PIPELINE→pipeline-test; D1:DB=a57dcbee…; assertion_secret_name=CONTEXT_FETCH_ASSERTION_SECRET_TEST; vectorize=spineworkspace-knowledge | — |
| `spineworkspace-spine-test` | **VERIFIED** | `7536b0af-e6fc-4654-ac8c-8b037c44009e` | 2026-10-05 21:27:43 IST | D1:DB=a57dcbee… | — |
| `integratewise-spine-test` | **PARTIAL** | `5892b2a9-7a5c-4e38-8428-030e61948cf3` | 2026-09-16 08:56:16 IST | D1:DB=a57dcbee… | — |
| `pipeline-test` | **VERIFIED** | `d496684f-c217-4a88-973f-d94b0c7b83bc` | 2026-09-16 19:05:36 IST | SPINE→pipeline-test; INTELLIGENCE→intelligence-test; KNOWLEDGE→knowledge-test; MCP→mcp-connector-test; D1:CACHE_DB=a57dcbee…; D1:CANONICAL_SPINE_DB=7ed968b2… | — |
| `intelligence-test` | **PARTIAL** | `f6ea07b5-d7d9-4aeb-8659-984eb801aead` | 2026-09-18 15:04:26 IST | PIPELINE→pipeline-test; KNOWLEDGE→knowledge-test; CONNECTOR→connector-test; D1:D1=a57dcbee… | — |
| `govern-test` | **VERIFIED** | `148f2e3c-31ad-4d06-84a4-6ca481c305be` | 2026-09-18 17:01:50 IST | D1:DB=a57dcbee…; D1:CONNECTIONS_DB=a57dcbee… | — |
| `integratewise-hermes-test` | **PARTIAL** | `397e98e9-49fd-4d11-a6be-f7e154a6ea48` | 2026-09-18 17:02:14 IST | SPINE→pipeline-test; PIPELINE→pipeline-test; KNOWLEDGE→knowledge-test; GOVERN→govern-test; CONNECTOR→connector-test | — |
| `spineworkspace-hermes-test` | **MISSING** | `—` | — | — | — |
| `continuity-test` | **VERIFIED** | `4acc93eb-5dba-4524-9e04-cc41a9a53e56` | 2026-09-18 07:56:34 IST | PIPELINE→pipeline-test; KNOWLEDGE→knowledge-test; D1:DB=a57dcbee… | — |
| `knowledge-test` | **VERIFIED** | `97f6536a-3b7d-438f-989b-0ca59b7c09a6` | 2026-09-18 10:35:23 IST | PIPELINE→pipeline-test; D1:DB=a57dcbee…; vectorize=integratewise-knowledge | — |
| `mcp-connector-test` | **VERIFIED** | `ee9a097a-6254-446b-829b-3da6d615d918` | 2026-09-28 16:47:34 IST | PIPELINE→pipeline-test; INTELLIGENCE→intelligence-test; KNOWLEDGE→knowledge-test; GOVERN→govern-test; D1:DB=a57dcbee… | — |
| `connector-test` | **VERIFIED** | `957cccfb-b876-41b6-9ee1-99308241e516` | 2026-08-25 15:56:03 IST | KNOWLEDGE→knowledge-test; MCP→mcp-connector-test; D1:EDGE_DB=a57dcbee… | — |

### Notes by worker

- **`gateway-test`** (VERIFIED): SPINE still legacy integratewise-spine-test (dual-worker drift). CONTEXT_FETCH isolated to context-fetch-test (Gate 2).
- **`context-fetch-test`** (VERIFIED): Canonical Spine path for test. Shares D1 a57dcbee with integratewise-spine-test.
- **`spineworkspace-spine-test`** (VERIFIED): Provisioned Gate 2. Wrangler database_name alias spineworkspace-spine-test maps to CF D1 name integratewise-spine-test (same UUID).
- **`integratewise-spine-test`** (PARTIAL): DUAL SPINE drift: still live; gateway-test SPINE → this worker. Shares D1 a57dcbee with spineworkspace-spine-test. Hard-keep per Gate 2.
- **`pipeline-test`** (VERIFIED): No integratewise-pipeline-test / spineworkspace-pipeline-test live. SPINE self-binds to pipeline-test.
- **`intelligence-test`** (PARTIAL): Live bindings lack CAPABILITY_GOVERN→govern-test and HERMES→spineworkspace-hermes-test declared in wrangler [env.test] (repo tip); live deploy predates isolation patch. Not redeployed this Gate.
- **`govern-test`** (VERIFIED): Live and in inventory.
- **`integratewise-hermes-test`** (PARTIAL): Name drift: gateway-test HERMES → integratewise-hermes-test. Wrangler wants spineworkspace-hermes-test which does NOT exist (10007). Hard-keep legacy.
- **`spineworkspace-hermes-test`** (MISSING): Declared in wrangler; not provisioned. Live traffic uses integratewise-hermes-test.
- **`knowledge-test`** (VERIFIED): Vectorize still integratewise-knowledge (not spineworkspace-knowledge).
- **`connector-test`** (VERIFIED): LOADER/STORE still staging-named workers (Gate 2 keep).

## Additional inventory (gateway mesh / hard-keep)

| Script | Status | version_id | Notes |
| --- | --- | --- | --- |
| `hub-controller-api-test` | **PARTIAL** | `4df1f966-dd84-440b-9e75-70ce2b4eb9cc` | Version live; settings returned zero bindings (opaque/empty). |
| `iw-agent-runtime-test` | **VERIFIED** | `203f35cf-a7e4-4563-9bd0-3d99a04d7703` | Gateway AGENT_RUNTIME target. |
| `integratewise-signals-test` | **VERIFIED** | `baac43c3-ac7f-4b9b-a6d6-38139dcc4cbf` | Hard-keep. SIGNALS_DB `c5126c74-…`. |
| `twin-orchestrator-test` | **VERIFIED** | `873b5200-95a5-440a-a3b4-d2bc48971d26` | Gateway TWIN_ORCHESTRATOR target. |
| `webhook-ingress-test` | **VERIFIED** | `54aaf1ba-d493-49d9-9c8a-dc5c25565e32` | Gateway WEBHOOK_INGRESS target. |

## Prod contrast (not freeze pins)

| Script | version_id | Last modified (IST) | Key contrast |
| --- | --- | --- | --- |
| `spineworkspace-gateway` | `682c90c6-5fc2-477a-9838-0b3a62c1cf4b` | 2026-10-03 15:01:52 IST | CONTEXT_FETCH→spineworkspace-context-fetch; D1:DB=ed1f534a… |
| `spineworkspace-context-fetch` | `2df2c0f4-bc49-4bf1-bb56-4541997b5ffe` | 2026-10-03 15:01:53 IST | SPINE→spineworkspace-spine; D1:DB=ed1f534a…; assertion_secret_name=CONTEXT_FETCH_ASSERTION_SECRET |
| `spineworkspace-spine` | `edf6616e-c988-4aa9-a10f-86f4b4900651` | 2026-09-30 15:18:33 IST | D1:DB=08d9f306… |
| `spineworkspace-pipeline` | `980ecefe-1b7b-43e2-9696-6b7c475e50b4` | 2026-09-30 23:18:17 IST | INTELLIGENCE→spineworkspace-intelligence; KNOWLEDGE→spineworkspace-knowledge; MCP→spineworkspace-mcp-connector; D1:CACHE_DB=ed1f534a…; D1:CANONICAL_SPINE_DB=1dfe12bc… |
| `spineworkspace-hermes` | `e21f7475-8a5e-4266-8edd-041e72213953` | 2026-09-30 16:08:32 IST | SPINE→spineworkspace-spine; PIPELINE→pipeline-prod; GOVERN→spineworkspace-govern |
| `spineworkspace-continuity` | `d5823004-bd64-4092-8651-0c3234700f29` | 2026-09-30 16:12:19 IST | PIPELINE→pipeline-prod; KNOWLEDGE→knowledge-prod; D1:DB=ed1f534a… |
| `spineworkspace-intelligence` | `911e0615-debd-46c8-8a0e-bd2871436287` | 2026-09-30 23:19:32 IST | PIPELINE→pipeline-prod; KNOWLEDGE→knowledge-prod; CONNECTOR→connector-prod; D1:D1=ed1f534a… |
| `mcp-connector-prod` | `dc916af0-a9b4-4947-a152-a7b9661ecfce` | 2026-07-19 20:40:55 IST | PIPELINE→pipeline-prod; INTELLIGENCE→intelligence-prod; KNOWLEDGE→knowledge-prod; D1:DB=ed1f534a… |

## release:check coverage

CORE_SERVICES for `--environment test`: pipeline, connector, mcp-connector, connector-sync, knowledge, continuity, intelligence, hermes (+ gateway when selected).

- Live hermes test worker name is **`integratewise-hermes-test`**, not wrangler `spineworkspace-hermes-test` (**MISSING**).
- `connector-sync-test` was commented out of gateway-test mesh in Gate 2 (worker may still be absent / not re-proved here).

## Key version IDs (quick reference)

| Worker | version_id |
| --- | --- |
| gateway-test | `abecdb56-737d-44c6-8a48-2025e4cce216` |
| context-fetch-test | `8b3cf339-c2ab-4176-90b1-0514d04a5d44` |
| spineworkspace-spine-test | `7536b0af-e6fc-4654-ac8c-8b037c44009e` |
| integratewise-spine-test | `5892b2a9-7a5c-4e38-8428-030e61948cf3` |

## Secrets policy

Only binding **names**, secrets-store **secret_name**, and **store_id** appear above. No secret values, tokens, or DATABASE_URL contents.

## Recommended next

**Gate 4 — workspace identity** (tenant / workspace fixtures for UAT). Keep Gate 1 UNPINNED until freeze criteria are explicit.

## Artifacts

- `docs/evidence/2026-10-05/uat0-gate3-runtime-revision-ledger.md` (this file)
- `docs/evidence/2026-10-05/uat0-gate3-runtime-revision-ledger.json`

