# Imported UX Pilot frames

Frames authored from the FINAL screen index (`docs/design/UX-PILOT-FINAL-PROMPT.md`) and imported
into the UX Pilot master page with the MCP `import { kind: "html", keepAsIs: true }` action. The
import is free (no credits) and keeps the HTML as given; a later AI refine is optional.

The HTML here is the exact source of the imported screen. Keep it in sync with the UX Pilot design
and with the coverage map (`apps/platform/lib/design-coverage-map.json`).

Rules: Tailwind CDN, Inter + JetBrains Mono, status pills per the FINAL brief, sample data labelled
in the status bar, no emoji, no "Level" labels, destination named Spine Fabric.

| File | Screen | UX Pilot design id | Destinations |
| --- | --- | --- | --- |
| plt-gov-001-approvals-and-execution-plans.html | 27 · Approvals & Execution Plans (PLT-GOV-001) | 1Y0IB8YQcwcv2RyCMIfb | `/govern/approvals` |
| plt-gov-002-governance-policies.html | 28 · Governance Policies (PLT-GOV-002) | Dk0IBRDGJODXAPY8qt44 | `/govern/policies` |
| plt-gov-003-hermes-executions-readback.html | 29 · Hermes Executions & Readback (PLT-GOV-003) | CL0ulDABfwtG0pudXXEt | `/govern/executions` |
| plt-gov-004-fortress-audit-traces.html | 30 · Fortress Audit & Traces (PLT-GOV-004) | W6Dh46bGJOqSQGVMg6HI | `/govern/audit`, `/govern/traces` |
| plt-dev-001-api-playground.html | 32 · API Playground (PLT-DEV-001) | CaZKU7sUeYFzeWongTDt | `/developers/playground` |
| plt-dev-002-api-keys-service-principals.html | 33 · API Keys & Service Principals (PLT-DEV-002) | 9wEBd8oppa51Teh0TYrS | `/developers/keys` |
| plt-dev-003-webhooks-deliveries.html | 34 · Webhooks & Deliveries (PLT-DEV-003) | ZmygBZrNq95l4lMwqJpq | `/developers/webhooks` |
| plt-dev-004-request-logs-usage.html | 35 · Request Logs & Usage (PLT-DEV-004) | nox2uj9onDZkrB06PTzN | `/developers/logs`, `/developers/usage` |
| plt-ctx-001-context-bundles-projections.html | 17 · Context Bundles & Projections (PLT-CTX-001) | ZdNcJd8KTbcT7r7naBw0 | `/context/bundles` |
| plt-ctx-002-files-documents-media.html | 18 · Files, Documents & Media (PLT-CTX-002) | FUJEPgMcZhbgTMzRPqew | `/context/files` |
| plt-ctx-003-pipelines-event-backbone.html | 20 · Pipelines & Event Backbone (PLT-CTX-003) | DAqaoNVKJeb2jtS6IJNy | `/pipelines` |
| plt-aih-001-models-routing.html | 23 · Models & Routing (PLT-AIH-001) | zIUAzbcUZoaye3rmzxJe | `/intelligence/models`, `/intelligence/routing` |
| plt-aih-002-playground-evaluations.html | 24 · Playground & Evaluations (PLT-AIH-002) | y8ELpiF9CIJAPe2Uummp | `/agentic/playground` |
| plt-aih-003-prompts-tools.html | 25 · Prompts & Tools (PLT-AIH-003) | 9ShP41k3Bq6cweVtQTim | `/agentic/prompts` |
| plt-org-002-members-one-access.html | 37 · Members & One Access (PLT-ORG-002) | RcLXBwX5FGNxQCMwGHBR | `/admin/members`, `/account` |
| plt-org-003-one-auth-security.html | 38 · One Auth & Security (PLT-ORG-003) | V7WMlv2SFraXPNoS5LNE | `/admin/security`, `/account` |
| plt-org-004-billing-metering-quotas.html | 39 · Billing, Metering & Quotas (PLT-ORG-004) | vfMwif34D00yrODnXNKp | `/admin/billing`, `/admin/entitlements`, `/admin/quotas` |
| plt-org-005-settings-help.html | 40 · Settings & Help (PLT-ORG-005) | bWtvzvelEQjeSN1B8iqU | `/settings/preferences`, `/settings/support` |
| ops-con-001-operator-console.html | 41 · Operator Console (OPS-CON-001) | lREwvRXkys3Ajfhiwsp9 | — (operator surface) |
| ops-con-002-operator-surface-pages.html | 42 · Operator Surface Pages (OPS-CON-002) | yHkHkqyaeEAOvYq2HEGk | — (operator surface) |
| plt-svc-001-service-management-registry.html | 43 · Service Management Registry (PLT-SVC-001) | AssscIuBNUncuwkWdoBP | `/operations/services` |
| plt-svc-002-service-management-detail.html | 44 · Service Management Detail (PLT-SVC-002) | icycX4Cx3OKPljjKndMd | `/operations/services` |
| ops-dep-001-deployment-release-console.html | 45 · Deployment & Release Console (OPS-DEP-001) | cdT5mNAidwAVMFy80s8O | — (operator surface) |
| plt-app-001-application-registry.html | 46 · Application Registry (PLT-APP-001) | dFSOPpF7GGjQ55XxuIym | `/organization/application-registry` |
| plt-anl-001-platform-analytics.html | 47 · Platform Analytics (PLT-ANL-001) | O0rcf6MAaFwKkhzQiQcE | `/usage` |
| plt-use-001-tenant-usage-metering-detail.html | 48 · Tenant Usage & Metering Detail (PLT-USE-001) | BosMBqWAWh8vcdQpBuVs | `/admin/costs`, `/admin/quotas` |
| ops-sec-001-secrets-bindings-health.html | 49 · Secrets & Bindings Health (OPS-SEC-001) | s1K05PwTAvxC80uDagIX | `/operations/bindings` |
| ops-inc-001-incidents-change-management.html | 50 · Incidents & Change Management (OPS-INC-001) | 68NtLTbiiQUaUsGl0BBr | `/operations/incidents` |
| ops-dat-001-data-operations.html | 51 · Data Operations (OPS-DAT-001) | rcZjRqWRQEcWOvWESq6p | `/operations/recovery` |
| plt-inb-001-unified-inbox.html | 52 · Unified Inbox (PLT-INB-001) | AOH4JuK6DgRWfNhS61i5 | — (no routed destination yet) |
| plt-sch-001-global-search-results.html | 53 · Global Search Results (PLT-SCH-001) | UsEI0t0yPd3WarVVVgzk | — (no routed destination yet) |
| plt-flg-001-feature-flags-experiments.html | 54 · Feature Flags & Experiments (PLT-FLG-001) | c6V1X8URB1EPQbLaShJA | `/settings/feature-flags` |
| ops-sup-001-support-access-impersonation.html | 55 · Support Access & Impersonation (OPS-SUP-001) | oQVk0YedS8gXRQSWWUVg | — (operator surface) |
| plt-evd-001-compliance-evidence-centre.html | 56 · Compliance & Evidence Centre (PLT-EVD-001) | ZlADuCjiwPqk4mI35Mqy | `/govern/evidence` |
| aih-fn-001-functions-pipelines.html | 58 · Functions & Pipelines (AIH-FN-001) | wiXc20N2mo3KY0SpEXi9 | — (workspace surface) |
| aih-set-001-agentic-home-settings.html | 59 · Agentic Home Settings (AIH-SET-001) | KXSCw6EfMKpuFRTnWe1T | — (workspace surface) |
