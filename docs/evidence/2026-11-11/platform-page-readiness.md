# Platform navigation census

All 59 navigation destinations were revisited in an actual local browser after the v0 consolidation and retained authorization workflow changes. Every page rendered a main panel and enforced signed-out entry. This is page and recovery evidence; unavailable fixture owners remain visibly unavailable.

| Route | Area | Observed state |
| --- | --- | --- |
| `/` | Home | rendered with unavailable evidence |
| `/account` | Home | rendered with unavailable evidence |
| `/readiness` | Home | rendered with unavailable evidence |
| `/activity` | Home | rendered |
| `/integrate` | Integrate | rendered with unavailable evidence |
| `/integrate/marketplace` | Integrate | rendered with unavailable evidence |
| `/integrate/hosts` | Integrate | rendered with unavailable evidence |
| `/integrate/activate` | Integrate | rendered |
| `/configure` | Configure | rendered |
| `/configuration` | Configure | rendered |
| `/configure/discovery` | Configure | rendered with unavailable evidence |
| `/configure/schemas` | Configure | rendered with unavailable evidence |
| `/configure/mappings` | Configure | rendered |
| `/configure/routes` | Configure | rendered with unavailable evidence |
| `/configure/policies` | Configure | rendered |
| `/configure/versions` | Configure | rendered |
| `/intelligence/twin` | Intelligence | rendered |
| `/intelligence/twin/agents` | Intelligence | rendered |
| `/intelligence/domains` | Intelligence | rendered |
| `/intelligence/models` | Intelligence | rendered |
| `/intelligence/routing` | Intelligence | rendered |
| `/intelligence/playground` | Intelligence | rendered |
| `/capabilities` | Capabilities | rendered with unavailable evidence |
| `/capabilities/mcp-pool` | Capabilities | rendered with unavailable evidence |
| `/capabilities/mcp-marketplace` | Capabilities | rendered |
| `/capabilities/network` | Capabilities | rendered with unavailable evidence |
| `/capabilities/assets` | Capabilities | rendered with unavailable evidence |
| `/context` | Context | rendered with unavailable evidence |
| `/context/knowledge` | Context | rendered |
| `/context/memory-providers` | Context | rendered |
| `/context/continuity` | Context | rendered with unavailable evidence |
| `/context/graph` | Context | rendered |
| `/pipelines` | Pipelines | rendered |
| `/pipelines/runs` | Pipelines | rendered |
| `/pipelines/workflows` | Pipelines | rendered |
| `/pipelines/reconciliation` | Pipelines | rendered with unavailable evidence |
| `/govern/approvals` | Govern | rendered with unavailable evidence |
| `/govern/policies` | Govern | rendered |
| `/govern/executions` | Govern | rendered |
| `/govern/audit` | Govern | rendered |
| `/govern/traces` | Govern | rendered |
| `/govern/observability` | Govern | rendered |
| `/developers` | Developers | rendered with unavailable evidence |
| `/developers/keys` | Developers | rendered |
| `/developers/playground` | Developers | rendered |
| `/developers/webhooks` | Developers | rendered |
| `/developers/logs` | Developers | rendered |
| `/developers/usage` | Developers | rendered |
| `/admin/organizations` | Admin | rendered with unavailable evidence |
| `/admin/members` | Admin | rendered with unavailable evidence |
| `/admin/security` | Admin | rendered with unavailable evidence |
| `/admin/billing` | Admin | rendered with unavailable evidence |
| `/control/fleet` | Control Board | rendered with unavailable evidence |
| `/control/tenants` | Control Board | rendered |
| `/control/releases` | Control Board | rendered |
| `/control/registries` | Control Board | rendered with unavailable evidence |
| `/control/incidents` | Control Board | rendered |
| `/control/reconciliation` | Control Board | rendered with unavailable evidence |
| `/control/access` | Control Board | rendered |

34 pages rendered without unavailable-evidence labels; 25 rendered a clear unavailable-evidence state for the deliberately incomplete census transport. None of the three former implementation-placeholder pages remains marked unresolved in the source catalog. Their successful mutations are tested separately against real SQLite owner handlers, not inferred from this census.

All 59 signed-out entry checks and 14 recovery/access cases passed. Browser errors, external requests and product mutations: zero.

The six Estate planning views and command-center redirect are supplemental routes retained from v0; they are excluded from the 59 customer/operator navigation destinations. They retain their operator gate and explicit illustrative-data notice.

[Browser receipt](platform-readiness-browser.json). Separate workflow evidence: [durable keys](durable-api-keys.md), [domain roles and Twin](domain-roles-and-twin.md), and [public entry/auth](public-entry-browser-readiness.md). The original connection/revocation and operational panel receipts remain in this directory.
