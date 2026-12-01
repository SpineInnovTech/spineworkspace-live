---
name: spine-context
description: "Read and organize verified business context, provider snapshots, and provenance metadata in Spine Fabric and Business Context. Use when inspecting records returned by live reads, mapping accounts/contacts/deals with sourceTool and rawId provenance, or auditing entity coverage and freshness."
---

# Spine Business Context & Provenance

Business context in Spine separates **verified source snapshots** from **canonical Spine Fabric entities** (`Account 360` / `Entity 360`).

## Provenance Contract

When ingesting or synchronizing records from any external system:

1. Preserve the exact upstream `sourceTool` identifier (for example `Google Drive`, `Google Calendar`, `HubSpot`, `Salesforce`).
2. Preserve the upstream record identifier (`rawId`) and parent account reference (`accountRawId`) so canonical lineage remains traceable.
3. Never synthesize sample companies, ARR figures, deals, or health scores when a provider read returns empty or unconfigured.

## Context Layers

- **Provider Snapshot**: Raw titles and summaries returned by live connector probes (`record.records`).
- **Canonical Entities & Schemas**: Base Spine classes (`account`, `deal`, `ticket`, `invoice`, `mail`) configured per tenant.
- **Resolution Match Key**: Configured match rule (`domain`, `email`, or `name`); saving the match key configures preference only and does not claim identity resolution has run.
- **Freshness**: Always report `lastSuccessAt` or `Never` directly from the latest live read.
