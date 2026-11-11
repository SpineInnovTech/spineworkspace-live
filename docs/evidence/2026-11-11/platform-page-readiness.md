# Platform navigation census

All 59 navigation destinations were visited in an actual local browser with synthetic owner transport. Every page rendered a main panel and enforced signed-out entry. This is page and recovery evidence, not a claim that every owner feature is complete.

| Route | Area | Observed state | Explicit limitation |
| --- | --- | --- | --- |
| `/` | Home | rendered with unavailable evidence | — |
| `/account` | Home | rendered with unavailable evidence | — |
| `/readiness` | Home | rendered with unavailable evidence | — |
| `/activity` | Home | rendered | — |
| `/integrate` | Integrate | rendered with unavailable evidence | — |
| `/integrate/marketplace` | Integrate | rendered with unavailable evidence | — |
| `/integrate/hosts` | Integrate | rendered with unavailable evidence | — |
| `/integrate/activate` | Integrate | rendered | — |
| `/configure` | Configure | rendered | — |
| `/configuration` | Configure | rendered | — |
| `/configure/discovery` | Configure | rendered with unavailable evidence | — |
| `/configure/schemas` | Configure | rendered with unavailable evidence | — |
| `/configure/mappings` | Configure | rendered | — |
| `/configure/routes` | Configure | rendered with unavailable evidence | — |
| `/configure/policies` | Configure | rendered | — |
| `/configure/versions` | Configure | rendered | — |
| `/intelligence/twin` | Intelligence | rendered with unavailable evidence | — |
| `/intelligence/twin/agents` | Intelligence | rendered | — |
| `/intelligence/domains` | Intelligence | explicitly unavailable | Per-domain roles are not resolved. |
| `/intelligence/models` | Intelligence | rendered | — |
| `/intelligence/routing` | Intelligence | rendered | — |
| `/intelligence/playground` | Intelligence | rendered | — |
| `/capabilities` | Capabilities | rendered with unavailable evidence | — |
| `/capabilities/mcp-pool` | Capabilities | rendered with unavailable evidence | — |
| `/capabilities/mcp-marketplace` | Capabilities | rendered | — |
| `/capabilities/network` | Capabilities | rendered with unavailable evidence | — |
| `/capabilities/assets` | Capabilities | rendered with unavailable evidence | — |
| `/context` | Context | rendered with unavailable evidence | — |
| `/context/knowledge` | Context | rendered | — |
| `/context/memory-providers` | Context | rendered | — |
| `/context/continuity` | Context | rendered with unavailable evidence | — |
| `/context/graph` | Context | rendered | — |
| `/pipelines` | Pipelines | rendered | — |
| `/pipelines/runs` | Pipelines | rendered | — |
| `/pipelines/workflows` | Pipelines | rendered | — |
| `/pipelines/reconciliation` | Pipelines | rendered with unavailable evidence | — |
| `/govern/approvals` | Govern | rendered with unavailable evidence | — |
| `/govern/policies` | Govern | rendered | — |
| `/govern/executions` | Govern | rendered | — |
| `/govern/audit` | Govern | rendered | — |
| `/govern/traces` | Govern | rendered | — |
| `/govern/observability` | Govern | rendered | — |
| `/developers` | Developers | rendered with unavailable evidence | — |
| `/developers/keys` | Developers | explicitly unavailable | Durable API key owner is not implemented. |
| `/developers/playground` | Developers | rendered | — |
| `/developers/webhooks` | Developers | rendered | — |
| `/developers/logs` | Developers | rendered | — |
| `/developers/usage` | Developers | rendered | — |
| `/admin/organizations` | Admin | rendered | — |
| `/admin/members` | Admin | rendered | — |
| `/admin/security` | Admin | rendered | — |
| `/admin/billing` | Admin | rendered | — |
| `/control/fleet` | Control Board | rendered | — |
| `/control/tenants` | Control Board | rendered | — |
| `/control/releases` | Control Board | rendered | — |
| `/control/registries` | Control Board | explicitly unavailable | Authoritative registry owner decision is pending. |
| `/control/incidents` | Control Board | rendered | — |
| `/control/reconciliation` | Control Board | rendered with unavailable evidence | — |
| `/control/access` | Control Board | rendered | — |

36 pages rendered without unavailable-evidence labels, 20 rendered a clear unavailable-evidence state for this fixture, and 3 explicitly report unresolved capabilities. All 59 signed-out entry checks and 14 recovery/access cases passed; browser errors and product mutations: zero. Internal Next development diagnostics were blocked separately.

[Machine-readable browser receipt](platform-readiness-browser.json). The connection and identity workflow proofs are separate from this read-only census.
