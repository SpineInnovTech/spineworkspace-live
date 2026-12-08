# Imported UX Pilot frames

Frames authored from the FINAL screen index (`docs/design/UX-PILOT-FINAL-PROMPT.md`) and imported
into the UX Pilot master page with the MCP `import { kind: "html", keepAsIs: true }` action. The
import is free (no credits) and keeps the HTML as given; a later AI refine is optional.

The HTML here is the exact source of the imported screen. Keep it in sync with the UX Pilot design
and with the coverage map (`apps/platform/lib/design-coverage-map.json`).

| File | Screen | UX Pilot design id | Destinations |
| --- | --- | --- | --- |
| `plt-gov-001-approvals-and-execution-plans.html` | 27 · Approvals & Execution Plans (PLT-GOV-001) | `1Y0IB8YQcwcv2RyCMIfb` | `/govern/approvals` |
| `plt-gov-002-governance-policies.html` | 28 · Governance Policies (PLT-GOV-002) | `Dk0IBRDGJODXAPY8qt44` | `/govern/policies` |
| `plt-gov-003-hermes-executions-readback.html` | 29 · Hermes Executions & Readback (PLT-GOV-003) | `CL0ulDABfwtG0pudXXEt` | `/govern/executions` |
| `plt-gov-004-fortress-audit-traces.html` | 30 · Fortress Audit & Traces (PLT-GOV-004) | `W6Dh46bGJOqSQGVMg6HI` | `/govern/audit`, `/govern/traces` |

Rules: Tailwind CDN, Inter + JetBrains Mono, status pills per the FINAL brief, sample data labelled
in the status bar, no emoji, no "Level" labels, destination named Spine Fabric.
| `plt-dev-001-api-playground.html` | 32 · API Playground (PLT-DEV-001) | `CaZKU7sUeYFzeWongTDt` | `/developers` |
| `plt-dev-002-api-keys-service-principals.html` | 33 · API Keys & Service Principals (PLT-DEV-002) | `9wEBd8oppa51Teh0TYrS` | `/developers/keys` |
| `plt-dev-003-webhooks-deliveries.html` | 34 · Webhooks & Deliveries (PLT-DEV-003) | `ZmygBZrNq95l4lMwqJpq` | `/developers/webhooks` |
| `plt-dev-004-request-logs-usage.html` | 35 · Request Logs & Usage (PLT-DEV-004) | `nox2uj9onDZkrB06PTzN` | `/developers/logs`, `/developers/usage` |
