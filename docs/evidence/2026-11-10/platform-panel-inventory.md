# Platform main-panel inventory — 2026-11-10

Source baseline: `0a862631` plus the current local cleanup. This inventory counts navigation destinations, not completed workflows. A non-placeholder body may still depend on an unavailable owner, schema or hosted binding. Production acceptance is not inferred.

| Area | Destination | Main-panel state | Source |
| --- | --- | --- | --- |
| Home | `/` — Overview | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/page.tsx) |
| Home | `/account` — One Access | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/account/page.tsx) |
| Home | `/readiness` — Readiness | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/readiness/page.tsx) |
| Home | `/activity` — Activity | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/activity/page.tsx) |
| Integrate | `/integrate` — Integration Manager | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/integrate/page.tsx) |
| Integrate | `/integrate/marketplace` — Connector Marketplace | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/integrate/marketplace/page.tsx) |
| Integrate | `/integrate/hosts` — Connected Hosts | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/integrate/hosts/page.tsx) |
| Integrate | `/integrate/activate` — Activation Hub | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/integrate/activate/page.tsx) |
| Configure | `/configure` — Configuration Manager | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/page.tsx) |
| Configure | `/configuration` — Workspace Drafts | Draft UI exists; hosted persistence disabled | [page.tsx](../../../apps/platform/app/(shell)/configuration/page.tsx) |
| Configure | `/configure/discovery` — Discovery | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/discovery/page.tsx) |
| Configure | `/configure/schemas` — Schemas | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/schemas/page.tsx) |
| Configure | `/configure/mappings` — Mappings | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/mappings/page.tsx) |
| Configure | `/configure/routes` — Routes | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/routes/page.tsx) |
| Configure | `/configure/policies` — Policies | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/policies/page.tsx) |
| Configure | `/configure/versions` — Compiled Versions | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/configure/versions/page.tsx) |
| Intelligence | `/intelligence/twin` — Twin Home | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/intelligence/twin/page.tsx) |
| Intelligence | `/intelligence/twin/agents` — Twin › Contributors | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/intelligence/twin/agents/page.tsx) |
| Intelligence | `/intelligence/domains` — Domain Intelligence | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/intelligence/domains/page.tsx) |
| Intelligence | `/intelligence/models` — Models & Providers | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/intelligence/models/page.tsx) |
| Intelligence | `/intelligence/routing` — Model Router | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/intelligence/routing/page.tsx) |
| Intelligence | `/intelligence/playground` — AI Playground | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/intelligence/playground/page.tsx) |
| Capabilities | `/capabilities` — Capability Manager | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/capabilities/page.tsx) |
| Capabilities | `/capabilities/mcp-pool` — MCP Pool | Registration/readback present; discovery/activation incomplete | [page.tsx](../../../apps/platform/app/(shell)/capabilities/mcp-pool/page.tsx) |
| Capabilities | `/capabilities/mcp-marketplace` — MCP Marketplace | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/capabilities/mcp-marketplace/page.tsx) |
| Capabilities | `/capabilities/network` — Spine Network | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/capabilities/network/page.tsx) |
| Capabilities | `/capabilities/assets` — Plugins · Tools · Skills | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/capabilities/assets/page.tsx) |
| Context | `/context` — Spine Fabric | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/context/page.tsx) |
| Context | `/context/knowledge` — Knowledge | Scoped search wired; locally fixture/browser verified | [page.tsx](../../../apps/platform/app/(shell)/context/knowledge/page.tsx) |
| Context | `/context/memory-providers` — Memory Providers | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/context/memory-providers/page.tsx) |
| Context | `/context/continuity` — Memory & Continuity | Direct DB reader; no supported hosted owner path | [page.tsx](../../../apps/platform/app/(shell)/context/continuity/page.tsx) |
| Context | `/context/graph` — Entity Graph | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/context/graph/page.tsx) |
| Pipelines | `/pipelines` — Pipelines | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/pipelines/page.tsx) |
| Pipelines | `/pipelines/runs` — Runs | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/pipelines/runs/page.tsx) |
| Pipelines | `/pipelines/workflows` — Workflows | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/pipelines/workflows/page.tsx) |
| Pipelines | `/pipelines/reconciliation` — Reconciliation | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/pipelines/reconciliation/page.tsx) |
| Govern | `/govern/approvals` — Approvals | Owner queue and saved-plan summary; decisions incomplete | [page.tsx](../../../apps/platform/app/(shell)/govern/approvals/page.tsx) |
| Govern | `/govern/policies` — Policies | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/govern/policies/page.tsx) |
| Govern | `/govern/executions` — Hermes Execution | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/govern/executions/page.tsx) |
| Govern | `/govern/audit` — Audit | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/govern/audit/page.tsx) |
| Govern | `/govern/traces` — Traces | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/govern/traces/page.tsx) |
| Govern | `/govern/observability` — Observability | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/govern/observability/page.tsx) |
| Developers | `/developers` — API Reference | Gateway catalogue wired; locally fixture/browser verified | [page.tsx](../../../apps/platform/app/(shell)/developers/page.tsx) |
| Developers | `/developers/keys` — API Keys | Unsafe preview key issuance retired; durable owner missing | [page.tsx](../../../apps/platform/app/(shell)/developers/keys/page.tsx) |
| Developers | `/developers/playground` — Playground | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/developers/playground/page.tsx) |
| Developers | `/developers/webhooks` — Webhooks | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/developers/webhooks/page.tsx) |
| Developers | `/developers/logs` — Request Logs | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/developers/logs/page.tsx) |
| Developers | `/developers/usage` — Usage | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(shell)/developers/usage/page.tsx) |
| Admin | `/admin/organizations` — Organizations | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/admin/organizations/page.tsx) |
| Admin | `/admin/members` — Members & Roles | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/admin/members/page.tsx) |
| Admin | `/admin/security` — Security | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/admin/security/page.tsx) |
| Admin | `/admin/billing` — Billing | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(shell)/admin/billing/page.tsx) |
| Control Board | `/control/fleet` — Fleet | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(control)/control/fleet/page.tsx) |
| Control Board | `/control/tenants` — Tenants | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(control)/control/tenants/page.tsx) |
| Control Board | `/control/releases` — Releases | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(control)/control/releases/page.tsx) |
| Control Board | `/control/registries` — Registries | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(control)/control/registries/page.tsx) |
| Control Board | `/control/incidents` — Drift & Incidents | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(control)/control/incidents/page.tsx) |
| Control Board | `/control/reconciliation` — Reconciliation Failures | Panel present; see workflow audit | [page.tsx](../../../apps/platform/app/(control)/control/reconciliation/page.tsx) |
| Control Board | `/control/access` — One Access Console | Placeholder: no functional module | [page.tsx](../../../apps/platform/app/(control)/control/access/page.tsx) |

**Count:** 59 destinations; 22 still render placeholder bodies (23 at baseline).

## Direct routes and retained applications

The navigation count excludes old direct URLs and retired apps. The local cleanup removes the unsupported `/onboarding` provisioning implementation and retires the duplicate `/platform/api-keys` issuance UI. Legacy One Access mock routes, raw Board persistence, Intelligence configuration, shared session renewal and retained `apps/web` authority are tracked separately in the completion review. Their source presence is not proof that they are deployed.
