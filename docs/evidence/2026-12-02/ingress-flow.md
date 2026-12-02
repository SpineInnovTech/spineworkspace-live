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
