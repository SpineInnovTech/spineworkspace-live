# §14.3 Screen → operation bindings (reconciled)

**Contract reconciliation:** Operation ids below are from the estate brief (pinned to `41ce4cf8`). On inventory SHA `5a4579625`, `services/gateway/src/platform-contract.json` publishes **137** operations. Live production probes were **not run** on this pass (agent environment).

**Legend for verification column:** `production` | `preview-only` | `not-tested` | `unavailable-by-design`

| Screen | App | Backing operations (contract) | Verification (2026-12-01) |
|---|---|---|---|
| Sign In and Sign Up | one-auth (Clerk) | session via One Auth / Clerk; today partly `apps/web` + platform login | not-tested — `apps/one-auth` missing |
| Workspace Onboarding | one-auth (target) | `onboarding_schema` dev/test only | unavailable-by-design in prod |
| Platform Overview | platform | `platform_services`, integrations, approvals, governance activity | not-tested |
| Organization & Workspaces | platform | `session_me`, `domain_roles_*`, `invitation_*`, `access_grants_*` | not-tested |
| Connector Marketplace | platform | `connector_catalog`, `integration_authorize` | not-tested |
| MCP Marketplace | platform | `integration_mcp_servers_*`, `mcp_inventory_*` | not-tested |
| Plugins, Skills & Accelerators | platform | none | unavailable-by-design |
| Connected AI Hosts | platform | `integration_host_*` | not-tested |
| Integration Manager | platform | `integration_*`, `connector_*` | not-tested |
| Activation Manager | platform | partial activation ops | not-tested |
| Configuration Manager | platform | `configuration_*` | not-tested |
| Integration Routes & Mapping | platform | `configuration_*` drafts | not-tested |
| Capability Fabric & MCP Pool | platform | `workbench_mcp_pool`, `mcp_*`, `capability_*` | not-tested |
| Book of Records & Spine Fabric | platform | `workspace_entities`, `projection_entity360`, `context_graph` | not-tested |
| Living Context & Memory | platform | `knowledge_search`, `continuity_*`, `personal_memory_*` | not-tested |
| Memory Planes & Triage | platform | `personal_memory_*` only | triage unavailable-by-design |
| Files, Documents & Media | platform | none | unavailable-by-design |
| Pipelines & Event Backbone | platform | `pipeline_console`, `pipeline_*` | not-tested |
| Approvals & Execution Plans | platform | `workspace_approval_*`, `execution_*` | not-tested |
| Hermes Executions & Readback | platform | `execution_*`, `governance_console_executions` | not-tested |
| Audit & Traces | platform | `governance_console_audit`, `governance_console_traces`, `configuration_audit` | not-tested |
| API Keys & Service Principals | platform | `api_keys_*` | not-tested |
| API Reference & Playground | platform | `platform_catalogue`, `developer_console`, `developer_check` | not-tested |
| Billing, Metering & Quotas | platform | none | unavailable-by-design (O6) |
| Operator — Estate & Incidents | admin | `control_console_*`, estate surfaces | not-tested |

When headless Wave 2 merges, add rows: `unified_registry_discover`, `unified_registry_invoke`, `workspace_approval_queue` for SDK/headless clients (not design screens).