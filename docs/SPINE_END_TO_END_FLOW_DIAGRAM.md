# Spine-Based End-to-End Flow — Landing to Every Feature

> Single diagram that explains **every step from landing to daily sync**, all **based on the Adaptive Spine**. No feature omitted.  
> **Canonical architecture:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Layers:** [ARCHITECTURE.md](ARCHITECTURE.md)

---

## Principle

**Every step is driven by the Adaptive Spine** (tenant Spine schema + Depth Matrix). If it’s not in the Spine, it’s not wired. Value is delivered only when the whole chain is Spine-based.

---

## Full flow (Landing → Daily Sync)

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│  LANDING / MARKETING                                                                          │
│  integratewise.ai (marketing repo) | app.integratewise.ai (this repo: apps/web)             │
│  • Pricing, platform, integrations, signup CTA                                                │
│  • No Spine yet — entry point only                                                            │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│  L0: SIGNUP / AUTH                                                                            │
│  • Supabase PKCE (Google SSO, GitHub SSO)                                                    │
│  • JWT → used for all API calls                                                               │
│  • x-tenant-id required on authenticated requests                                            │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│  L0: ONBOARDING (Who / Why / Domain)                                                          │
│  • User selects domain(s): Sales, CSM, Finance, Engineering, …                                │
│  • Optional: connector choices (HubSpot, Salesforce, …)                                        │
│  • On complete → POST /api/v1/workspace/initialize                                             │
│  • BFF upserts tenant_spine_config (domains, active_ctx, schema_version, depth_matrix_snapshot)│
│  • SPINE: tenant_spine_config created/updated — all later steps resolve from this             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                          L0 → L3: tenant_id + Spine config now drive everything
                                          │
          ┌───────────────────────────────┼───────────────────────────────┐
          ▼                               ▼                               ▼
┌─────────────────────┐     ┌─────────────────────┐     ┌─────────────────────────────────────┐
│  L1: PERSONAL VIEW  │     │  L1: WORK VIEW      │     │  L1: CONNECTORS & INTEGRATIONS     │
│  • getPersonalNav() │     │  • getWorkNav(domain)│     │  • GET tenant-config (BFF)         │
│  • contentDomain=   │     │  • ContentRouter    │     │  • Connector list/status (CONNECTOR)│
│    PERSONAL         │     │  • DOMAIN_CONTENT_   │     │  • OAuth: /oauth, tenants (authorize│
│  • Personal Today,  │     │    MAP[domain][id]  │     │    /callback)                       │
│    Tasks, Knowledge │     │  • Domain dashboards│     │  • Sync: POST /api/sync/:tenantId   │
│                     │     │    (RevOps, CS, …)  │     │    phase: creamy | needed, since   │
└─────────────────────┘     └─────────────────────┘     └─────────────────────────────────────┘
          │                               │                               │
          │                               │                               │ connector-sync
          │                               │                               ▼
          │                               │               ┌─────────────────────────────────────┐
          │                               │               │  CONNECTOR SYNC (SYNC_QUEUE)        │
          │                               │               │  • Jobs: tenantId, provider, phase, │
          │                               │               │    since, entities                  │
          │                               │               │  • Calls CONNECTOR: POST .../sync/  │
          │                               │               │    :provider/:entityType           │
          │                               │               │  • Response entities → PIPELINE_QUEUE│
          │                               │               │  • KV: lastSyncCompleted, last_creamy_at│
          │                               │               └─────────────────────────────────────┘
          │                               │                               │
          │                               │               ┌───────────────┴───────────────┐
          │                               │               │  WEBHOOKS (optional path)      │
          │                               │               │  POST /webhooks/:provider      │
          │                               │               │  → WEBHOOK_INGRESS (signature   │
          │                               │               │  verified) → broadcast /      │
          │                               │               │  PIPELINE_QUEUE if wired       │
          │                               │               └───────────────────────────────┘
          │                               │                               │
          │                               │                               ▼
          │                               │               ┌─────────────────────────────────────┐
          │                               │               │  LOADER: 8-STAGE PIPELINE            │
          │                               │               │  Analyze → Classify → Filter →     │
          │                               │               │  Refine → Extract → Validate →     │
          │                               │               │  Sanity → Sectorize                 │
          │                               │               │  • tenant_id → getTenantAllowed-    │
          │                               │               │    DomainKeys(tenant_spine_config) │
          │                               │               │  • S3 Filter: skip if domain not   │
          │                               │               │    in tenant config                │
          │                               │               │  • iw_canonical_fields → Spine     │
          │                               │               │    column names only               │
          │                               │               └─────────────────────────────────────┘
          │                               │                               │
          │                               │                               ▼
          │                               │               ┌─────────────────────────────────────┐
          │                               │               │  NORMALIZER (PIPELINE consumer)     │
          │                               │               │  • getTenantAllowedEntityTypes()  │
          │                               │               │  • Filter: drop if _entity_type    │
          │                               │               │    not in tenant config             │
          │                               │               │  • Sectorize → write ONLY to      │
          │                               │               │    Spine tables (Supabase)          │
          │                               │               │  • Signals → SIGNAL_QUEUE           │
          │                               │               │  • Optional: PYTHON_INTELLIGENCE_   │
          │                               │               │    URL /analyze (Spine payload)     │
          │                               │               │  • On max retries → DLQ_QUEUE       │
          │                               │               └─────────────────────────────────────┘
          │                               │                               │
          │                               │                               ▼
          │                               │               ┌─────────────────────────────────────┐
          │                               │               │  SPINE (Supabase)                    │
          │                               │               │  • Domain tables (accounts, deals,  │
          │                               │               │    contacts, invoices, tickets…)   │
          │                               │               │  • tenant_spine_config              │
          │                               │               │  • actions (HITL queue)             │
          │                               │               │  • governance_audit_log              │
          │                               │               │  • context_extractions, files       │
          │                               │               │  • ai_sessions, ai_session_memories │
          │                               │               │  • goal_refs, iw_cross_links        │
          │                               │               └─────────────────────────────────────┘
          │                               │                               │
          │                               │                               │
          │                               ▼                               │
          │               ┌─────────────────────────────────────────────┐│
          │               │  BFF (WORKFLOW) — all Spine/tenant-scoped    ││
          │               │  • GET tenant-config (tenant_spine_config)   ││
          │               │  • GET dashboard (effectiveDomain from       ││
          │               │    tenant domains)                           ││
          │               │  • GET readiness (only tenant domains)      ││
          │               │  • GET projection (dept in tenant domains)  ││
          │               │  • GET/POST HITL queue (actions table)       ││
          │               │  • GET evidence (audit / evidence_refs)     ││
          │               │  • POST initialize (upsert tenant_spine_config)│
          │               └─────────────────────────────────────────────┘
          │                               │                               │
          │                               ▼                               │
          │               ┌─────────────────────────────────────────────┐│
          │               │  ENTITY 360 (Spine + Knowledge + Signals)   ││
          │               │  • buildAccount360View (BFF)                ││
          │               │  • fuseSources (Think)                       ││
          │               │  • 007_entity360.sql (Supabase view)          ││
          │               │  • Input: Spine + context + AI sessions       ││
          │               │    linked by entity_type/entity_id           ││
          │               └─────────────────────────────────────────────┘
          │                               │                               │
          │                               ▼                               │
          │               ┌─────────────────────────────────────────────┐│
          │               │  L2: THINK (INTELLIGENCE)                    ││
          │               │  • Consumes Entity 360 only                  ││
          │               │  • Produces action_proposals (Spine-shaped)  ││
          │               │  • Evidence refs persisted                  ││
          │               │  • context-to-truth, brainstorm, twin,      ││
          │               │    insights (all Spine-shaped I/O)           ││
          │               └─────────────────────────────────────────────┘
          │                               │                               │
          │                               ▼                               │
          │               ┌─────────────────────────────────────────────┐│
          │               │  GOVERN (INTELLIGENCE) — Hard gate           ││
          │               │  • No token = no execution                   ││
          │               │  • Policy check; audit log with correlation ││
          │               └─────────────────────────────────────────────┘
          │                               │                               │
          │                               ▼                               │
          │               ┌─────────────────────────────────────────────┐│
          │               │  HITL QUEUE (BFF + actions table)            ││
          │               │  • getApprovalQueue, hitlAction(approve|deny)│
          │               │  • Frontend: Intelligence Overlay HITL view  ││
          │               └─────────────────────────────────────────────┘
          │                               │                               │
          │                    ┌──────────┴──────────┐                    │
          │                    ▼                     ▼                    │
          │               ┌─────────┐          ┌─────────┐                 │
          │               │  ACT    │          │ ADJUST  │                 │
          │               │ Execute│          │ Denial  │                 │
          │               │ → Spine │          │ → decision_memory,       │
          │               │ /Knowledge        │   Think feedback          │
          │               │ CONNECTOR          └─────────┘                 │
          │               │ write-back)                                      │
          │               └────┬────┘                                        │
          │                    │                                              │
          │                    └──────────────► Pipeline re-ingest → Spine ◄──┘
          │                                     (loop continues)
          │
          │
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  FLOW B: DOCS / EMAILS
          │  • Context extractor → entity linking → Spine (context_extractions, files, entity_id)
          │  • Knowledge: ingest, search, processing-status, extraction-feedback, reprocess
          │  • All linked via entity_type/entity_id (Spine)
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  FLOW C: AI CHAT / MCP
          │  • MCP Connector: capture_session, write_session_summary → ai_sessions, ai_session_memories
          │  • Triage → consolidated_memories with entity_type/entity_id → Entity 360 includes them
          │  • THINK uses in fusion; proposals Spine-shaped
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  ANALYTICS (BFF + D1)
          │  • POST /api/v1/analytics/conversion, /performance → D1 (conversion_events, performance_metrics)
          │  • GET dashboard, funnels, tests; daily_aggregates (cron); stream broadcast
          │  • Frontend: conversion-optimizer, performance-monitor (when in src)
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  REAL-TIME STREAM (BFF)
          │  • /stream, /ws, /sse → SignalStreamDO, PresenceDO
          │  • Analytics channel: conversion_batch, performance_alert
          │  • stream-client.ts: createAnalyticsStream, createSignalStream
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  NO-HALLUCINATION LIBRARY + MCP + PYTHON
          │  • public/llm.txt, context.json, .well-known/ai-context.json (Spine meta grounding)
          │  • MCP (n8n): query_context, create_task, analyze_with_python → Spine-backed or Spine-shaped
          │  • Python /analyze: Normalizer calls with Spine payload; recommendations → Govern/HITL/Act
          ├─────────────────────────────────────────────────────────────────────────────────────
          │  GOALS & METRICS / CROSS-DOMAIN / EVIDENCE
          │  • goal_refs[] on Spine records; progress from Spine data
          │  • iw_cross_links: deal → contract → invoice, account → tickets, etc.
          │  • Evidence Drawer: evidence_refs from THINK; audit_log; Spine-linked
          └─────────────────────────────────────────────────────────────────────────────────────
```

---

## Layer summary (L0 → L1 → L2 → L3)

| Layer | What | Spine link |
|-------|------|------------|
| **L0** | Landing, signup, onboarding | Onboarding creates/updates **tenant_spine_config**; no workspace value without it. |
| **L0 → L3** | workspace.initialize | BFF upserts tenant_spine_config; L3 (backend) uses it for all tenant-scoped behaviour. |
| **L1** | Personal view, Work view (domain), nav, dashboards | **DOMAIN_CONTENT_MAP** and module list driven by tenant_spine_config.domains; dashboard/readiness/projection BFF endpoints scope by tenant config. |
| **L1 → L2** | setViewContext, tenant-config | L2 (Think, Govern, HITL, Act) receives tenant_id + view context; reads Entity 360 (Spine + Knowledge + Signals). |
| **L2** | Entity 360, THINK, GOVERN, HITL, ACT, ADJUST | All read/write **only** Spine tables/views and Spine-shaped proposals; Evidence Drawer Spine-linked. |
| **L3** | Gateway, BFF, CONNECTOR, PIPELINE, Normalizer, Intelligence, Knowledge | Every service operates on **Spine-shaped data only**; Connectors/Loader/Normalizer resolve tenant_id → tenant config and restrict to Spine. |

---

## Feature checklist (all Spine-based)

| Feature | Where | Spine / tenant link |
|---------|--------|---------------------|
| Landing / signup | apps/web, marketing | Entry only; no Spine until onboarding. |
| Onboarding | apps/web, BFF initialize | Creates **tenant_spine_config** (domains, depth_matrix_snapshot). |
| Tenant config / dashboard / readiness / projection | BFF | Read **tenant_spine_config**; scope by **tenant_domains**. |
| Connectors: list, OAuth, status, disconnect | CONNECTOR, Tenants | Tenant-scoped; OAuth callback writes to Supabase connectors. |
| Sync: creamy / needed / delta | connector-sync, CONNECTOR, Loader | phase/since; entities → PIPELINE_QUEUE; **Loader** filters by tenant allowed domains. |
| 8-stage pipeline | Loader | **getTenantAllowedDomainKeys**; S3 skips domain not in tenant config. |
| Normalizer → Spine | Normalizer | **getTenantAllowedEntityTypes**; filter drops entity_type not in config; sectorize writes **only** Spine tables. |
| Webhooks | WEBHOOK_INGRESS | Signature verification; optional forward to pipeline. |
| Entity 360 | BFF views, Think fuseSources | Built from **Spine + Knowledge + Signals** (entity_type/entity_id). |
| THINK / context-to-truth / brainstorm / twin / insights | INTELLIGENCE | Consumes Entity 360; outputs **Spine-shaped** proposals. |
| GOVERN | INTELLIGENCE | Hard gate; audit with correlation_id. |
| HITL queue / hitlAction | BFF, actions table | Pending items from Spine/actions; Approve/Deny → Act or Adjust. |
| ACT / ADJUST | INTELLIGENCE | ACT writes back via CONNECTOR/Spine; ADJUST → decision_memory. |
| Evidence Drawer / audit | BFF | evidence_refs, audit_log; Spine-linked. |
| Flow B (docs/emails) | Knowledge, context | Stored/linked via Spine (context_extractions, files, entity_id). |
| Flow C (AI/MCP) | MCP Connector, ai_sessions | entity_type/entity_id link to Spine; Entity 360 includes. |
| Analytics | BFF, D1 | conversion_events, performance_metrics, daily_aggregates; tenant_id. |
| Real-time stream | BFF SignalStreamDO | Analytics channel; optional signals. |
| No-Hallucination Library | public/ | llm.txt, context.json, .well-known (meta grounding); Spine = data. |
| MCP / Python API | n8n, apps/dev-portal | Tools call Spine-backed APIs; Python /analyze receives **Spine payload**. |
| Goals & metrics / cross-domain | Spine | goal_refs, iw_cross_links; progress from Spine. |

---

## References

- **Spine architecture (full):** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md)
- **Product architecture:** [ARCHITECTURE.md](ARCHITECTURE.md)
- **Gateway route table:** SPINE_AS_FOUNDATION_ARCHITECTURE.md § Complete end-to-end wiring
- **Adaptive Spine end-to-end (12 steps):** SPINE_AS_FOUNDATION_ARCHITECTURE.md § Adaptive Spine End-to-End: Onboarding to Daily Sync
- **Happy paths:** [FULL_REPO_WIRING_HAPPY_PATHS.md](FULL_REPO_WIRING_HAPPY_PATHS.md)
