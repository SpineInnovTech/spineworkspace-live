# Integration & ingress: the measured data flow

_Read from every unit's Wrangler config (queue producers/consumers + service bindings). A queue name appears here
only because a service declares it; nothing below is inferred._

## The chain that exists

    provider -> webhook-ingress --+--> PIPELINE_QUEUE ----> pipeline-process --> pipeline (consumer)
                                   +--> REPO_SYNC_QUEUE ---> canonical-repo-sync --> NO CONSUMER
                                   +--> service ------------> CONNECTOR, MCP

    host connect -> connector ---+--> PIPELINE_QUEUE ---> pipeline-process --> pipeline
                                 +--> KNOWLEDGE_QUEUE -> knowledge-ingest --> knowledge
                                 +--> service ----------> LOADER, MCP

                    connector-sync -> SYNC_QUEUE ------> connector-sync (consumer)
                    loader --------> PIPELINE_QUEUE ---> pipeline-process --> pipeline
                    mcp-connector -> PIPELINE_QUEUE / KNOWLEDGE_QUEUE

Gateway fans out to PIPELINE, PIPELINE_MEMORY_REVIEW, CONNECTOR, MCP_CONNECTOR, CONNECTOR_SYNC, KNOWLEDGE, SPINE and
WEBHOOK_INGRESS - 8 of its 27 bindings are the integration core.

## What is wired

| Queue | Producers | Consumer | State |
| --- | --- | --- | --- |
| `pipeline-process` | connector, intelligence, loader, mcp-connector, pipeline, webhook-ingress (6) | pipeline | wired |
| `knowledge-ingest` | connector, mcp-connector, pipeline (3) | knowledge | wired |
| `connector-sync` | connector-sync | connector-sync | wired (self) |
| `signals` | pipeline, signals | signals | wired |
| `memory-promote` | intelligence, pipeline | pipeline | wired |
| `continuity-triage` | continuity | continuity | wired |
| `execution-outcomes` | hermes | hermes | wired |
| `accelerator-trigger` | pipeline | pipeline | wired |
| `memory-consolidation-tasks` | knowledge | knowledge | wired |

## What is not

| Queue | Producers | Consumer | Consequence |
| --- | --- | --- | --- |
| `intelligence-act` | intelligence, workflow | none | an approved action is enqueued and never executed - the write-back leg is open |
| `ops-dlq` | intelligence, pipeline, task-management | none | a failed message has nowhere to land; failures vanish instead of being replayable |
| `intelligence-events` | pipeline | none | derived intelligence never reaches a subscriber |
| `canonical-repo-sync` | webhook-ingress | none | repo webhooks are accepted into a queue nobody drains |

## Reading

Ingress and host connection are genuinely wired: a provider event reaches `pipeline-process`, and pipeline consumes it.
The loop is open at the output end - `intelligence-act` and `ops-dlq` - so the estate ingests, derives and proposes, and
then cannot execute or record the failure. Every UI claim about governed execution, receipts and reconciliation rests on
those two consumers, which do not exist yet.

## Correction (same day, after the audit was fixed)

The audit above read only top-level `queues.consumers`. Queue declarations in this repository are frequently
environment-scoped (`[[env.prod.queues.consumers]]`, `[[env.test.queues.consumers]]`), so those consumers were invisible
and four queues were reported as consumerless. With `scripts/queue-wiring-audit.py` reading both scopes:

| Queue | Reported before | Actual consumers |
| --- | --- | --- |
| `ops-dlq` | none | `intelligence`, and now `pipeline` |
| `intelligence-act` | none | `intelligence` |
| `intelligence-events` | none | `intelligence` |
| `canonical-repo-sync` | none | **none - genuinely orphaned** |

Three of the four were an artifact of the measurement, not a defect in the estate. The genuine orphans are
`canonical-repo-sync` (web union) and `pipeline-process-test` (TEST producers with no TEST consumer), both unchanged by
this pass except that the test consumer is now declared.
