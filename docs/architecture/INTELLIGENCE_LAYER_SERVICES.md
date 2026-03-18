# Intelligence Layer Services (L2)

> Single checklist for **Intelligent Layer** capabilities: where each is implemented and how Gateway routes to it.  
> **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md) | **Gateway wiring:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §2

---

## Overview

The **Intelligence Layer** is implemented by one consolidated Worker: **integratewise-intelligence** (`services/intelligence`). It merges:

- **Think** — signals, situations, proposals, accelerators, analyze
- **Act** — execute, proposals
- **Govern** — policies, approve, audit
- **Agents** — colony, single-agent (research, analyst, writer, planner, executor)
- **Cognitive-brain** — Flow C: context-to-truth, brainstorm, twin, insights, decisions, trust, simulation, drift

Gateway binding: `INTELLIGENCE` → `integratewise-intelligence`. All paths below are rewritten as needed and forwarded to this Worker.

---

## Capability checklist

| Capability               | Gateway path(s)                                                                   | Rewritten to (internal)                 | Implemented in            | Status |
| ------------------------ | --------------------------------------------------------------------------------- | --------------------------------------- | ------------------------- | ------ |
| **Signals**              | `/api/v1/intelligence/signals`, `/api/v1/cognitive/signals`                       | `/v1/signals`                           | `think`                   | ✅     |
| **Situations**           | `/api/v1/intelligence/situations`                                                 | `/v1/situations`                        | `think`                   | ✅     |
| **Think analyze**        | `/api/v1/cognitive/think/analyze`                                                 | `/v1/think/analyze`                     | `think`                   | ✅     |
| **Act execute**          | `/api/v1/cognitive/act/execute`                                                   | `/act/execute`                          | `act`                     | ✅     |
| **Govern policies**      | `/api/v1/cognitive/govern/policies`, `.../policies/*`                             | `/v1/policies`, `/v1/policies/*`        | `govern`                  | ✅     |
| **Brainstorm**           | `/api/v1/brainstorm`                                                              | `/v1/brainstorm`                        | `cognitive-brain` (think) | ✅     |
| **Twin**                 | `/api/v1/cognitive/twin`, `.../twin/*`                                            | `/v1/twin`, `/v1/twin/*`                | `cognitive-brain`         | ✅     |
| **Insights**             | `/api/v1/cognitive/insights`, `.../insights/*`                                    | `/v1/insights`, `/v1/insights/*`        | `cognitive-brain`         | ✅     |
| **Context-to-truth**     | `/api/v1/cognitive/context-to-truth`, `.../context-to-truth/*`                    | `/v1/cognitive/context-to-truth`, `...` | `cognitive-brain`         | ✅     |
| **Accelerators**         | `/api/v1/intelligence/accelerator/*`                                              | `/v1/accelerator/*`                     | `think`                   | ✅     |
| **Agents**               | `/api/v1/agents/*` (colony, health, research, analyst, writer, planner, executor) | `/colony/*`, `/agent/*`, `/health`      | `agents`                  | ✅     |
| **Act proposals**        | `/act/*`, `/proposals/*`                                                          | (no rewrite)                            | `act`                     | ✅     |
| **Govern approve/audit** | `/approve/*`, `/audit/*`, `/govern/*`, `/policies/*`                              | (no rewrite)                            | `govern`                  | ✅     |

---

## Service layout (code)

| Component               | Path                                    | Role                                                                                                                                                                                  |
| ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------ | ------- | ---------- |
| **Consolidated worker** | `services/intelligence/src/index.ts`    | Routes by path to think / act / govern / agents / cognitive-brain; queue consumers: signals, act, ops.dlq                                                                             |
| **Think**               | `services/think/src/index.ts`           | `/v1/signals`, `/v1/situations`, `/v1/think/analyze`, `/v1/accelerator/*` (health-score, churn-prediction, revenue-forecast, pipeline-velocity, nps-analysis, data-quality, registry) |
| **Cognitive-brain**     | `services/think/src/cognitive-brain.ts` | `/v1/brainstorm`, `/v1/cognitive/*`, `/v1/decisions`, `/v1/trust`, `/v1/simulation`, `/v1/drift`, `/v1/twin`, `/v1/insights`                                                          |
| **Act**                 | `services/act/src/index.ts`             | `/act/*`, `/proposals/*`                                                                                                                                                              |
| **Govern**              | `services/govern/src/index.ts`          | `/policies/*`, `/approve/*`, `/audit/*`, `/govern/*`                                                                                                                                  |
| **Agents**              | `services/agents/src/index.ts`          | `/colony/*`, `/agents/*`, `/agent/{research                                                                                                                                           | analyst | writer | planner | executor}` |

---

## Related workers (not part of INTELLIGENCE)

| Worker  | Binding | Role                                                                                                              |
| ------- | ------- | ----------------------------------------------------------------------------------------------------------------- |
| **BFF** | BFF     | HITL queue, evidence, audit, workspace, stream                                                                    |
| **L2**  | L2      | `/api/v1/l2/insights`, `/api/v1/l2/recommendations`, `/api/v1/l2/events` — UI-facing insights and recommendations |

---

## Verification

- **Gateway:** `services/gateway/src/index.ts` — `routeIntelligenceRequest()` rewrites and forwards to `env.INTELLIGENCE`.
- **Wrangler:** `services/gateway/wrangler.toml` — `INTELLIGENCE` → `integratewise-intelligence`.
- **Intelligence worker:** `services/intelligence/src/index.ts` — path-based dispatch to think, act, govern, agents, cognitive-brain; default to think (signals, accelerators).

When adding a new Intelligence capability: (1) implement in the appropriate sub-service (think, act, govern, agents, cognitive-brain); (2) add internal path in `services/intelligence/src/index.ts` if needed; (3) add Gateway rewrite in `routeIntelligenceRequest()` if the public path uses `/api/v1/...`.
