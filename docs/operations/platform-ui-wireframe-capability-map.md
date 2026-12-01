# Platform UI Wireframe → Registered Capability Map (2026-11-27)

**Wireframe Source:** `NirmalPrinceJ/Platform-ui-wireframe` (Next.js 16 + Figma Make + Liquid Glass / `@spineworkspace/design-system`)  
**Target Monorepo:** `SpineInnovTech/spineworkspace-live` (`apps/platform`, `apps/agentic-home`, `apps/admin`, `apps/marketing`, `apps/docs`)  
**Wiring Model:** Figma functional components bind to **Unified MCP Registry capability IDs** (`spine.invoke(capabilityId, input)`) rather than hardcoded REST endpoints or local Payload collections.

---

## 1. Platform UI & Figma Component → Capability Contract Table

| Wireframe Component / Module (`Platform-ui-wireframe`) | Target Monorepo App & Route | Registered Capability IDs (Unified MCP Registry) | Adaptive Spine / Runtime Backing |
| :--- | :--- | :--- | :--- |
| **`PlatformOverview`** (`overview`) | `apps/platform` (`/`, `/overview`) | `integration.list`, `mcp.pool.list`, `schema.adaptive.get` | Gateway `/api/v1/platform`, `/api/v1/onboarding/schema` |
| **`IntegrationManager`** (`integration`) | `apps/platform` (`/integrate`) | `integration.list`, `capability.activate` | `services/gateway/integrations`, `services/marketplace-installation` |
| **`ConnectorMarketplace`** (`marketplace`) | `apps/platform` (`/integrate/marketplace`) | `connector.catalog.list`, `capability.activate` | `packages/connectors`, `/api/v1/connectors/catalog` |
| **`ManagedConnectors`** (`connectors`) | `apps/platform` (`/connections`, `/integrate/connections/[id]`) | `integration.list`, `host.connections.list` | `services/gateway/connection-registry` |
| **`ActivationHub`** (`activation`) | `apps/platform` (`/integrate/activate`, `/readiness`) | `capability.activate`, `schema.adaptive.get`, `schema.adaptive.propagate` | `services/schema-ai` + `services/marketplace-installation` |
| **`McpMarketplace` / `McpManagementConsole` / `SpineTools` / `PluginMarketplace`** | `apps/platform` (`/capabilities/mcp-pool`, `/capabilities/mcp-marketplace`, `/capabilities/network`) | `mcp.pool.list`, `capability.activate` | `services/mcp-pool`, `services/mcp-connector` |
| **`UserProjection` — Connected Hosts** (`connected-hosts`) | `apps/platform` (`/integrate/hosts`) | `host.connections.list` | `config/hosts/host-adapters.json`, `/api/v1/integrations/host-estate` |
| **`SpineFabricConsole` / `MemoryConsole` / `ContinuityBridge`** | `apps/platform` (`/context`, `/memory`) & `apps/agentic-home` | `knowledge.search`, `continuity.context.get`, `schema.adaptive.get` | `services/knowledge`, `services/continuity`, `services/spine` |
| **`ApprovalGate`** (`approvals`) | `apps/platform` (`/govern/approvals`) | `governance.approvals.list`, `governance.approvals.decide` | `services/govern` + `services/hermes` |
| **`TwinWorkbench` / `RoleAwareTwinWorkbench` / `AiStudio` / `AgentTasks`** | `apps/agentic-home` (`/`, `/twin`, `/models`, `/plans`) | `twin.session.create`, `twin.propose`, `work.items.list`, `continuity.context.get` | `services/intelligence`, `services/twin-orchestrator` |
| **`AdminConsole` / `OneAccessConsole` / `ApiRuntime` / `FunctionalBlueprint`** | `apps/admin` (`/overview`, `/tenants`, `/registries`, `/monitor/*`) | `dev.repo.discover`, `dev.deploy.inspect` (Profile 1 operator-gated) | `@spineworkspace/operator-auth`, `services/admin`, `services/dev-mcp` |
| **`LandingPage` / `EntryExperience` / `DocsSite`** | `apps/marketing` & `apps/docs` | Public unauthenticated discovery + One Auth handoff | `apps/marketing/proxy.ts`, `@spineworkspace/design-system` |

---

## 2. Exclusion Boundary (Never Ported from `Platform-ui-wireframe`)

- **Payload CMS Authority**: `src/collections/*`, `src/payload.config.ts`, `src/lib/app-auth.ts`, and local `/api/v1/{auth,marketplace,workbench,studio}` Payload handlers are **never** ported.
- **Synthetic Fixtures**: `src/workbench-resolver/sample-spine.ts`, `test-identities.ts`, `cs-full-bench-snapshot.ts`, and inline `modelCatalog` arrays are excluded. Unavailable capabilities render honest empty/unavailable states.
- **Human Workbench Domain Views (`src/workbench/*`, `src/domain-workbench/*`)**: Owned by the 13 dedicated Domain Human Workbench repositories (`account-success` + `Business_Intelligence` templates), not `apps/platform`.
