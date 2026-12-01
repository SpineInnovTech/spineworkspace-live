import type { GovernedTransport, JsonBody } from "../transport.js";
import type { SpineWorkspace } from "../platform-client.js";

export type SdkRegistryProfile = "dev" | "runtime";

export interface RegisteredCapabilityDescriptor {
  id: string;
  title: string;
  profile: SdkRegistryProfile;
  category:
    | "tool"
    | "resource"
    | "prompt"
    | "connector"
    | "host_connector"
    | "internal_service"
    | "skill"
    | "workflow"
    | "schema"
    | "projection"
    | "capability"
    | "policy";
  requiresApproval: boolean;
}

export const SDK_REGISTERED_CAPABILITIES: readonly RegisteredCapabilityDescriptor[] = [
  { id: "account.context.get", title: "Account 360 Context", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "account.portfolio.list", title: "Account Portfolio List", profile: "runtime", category: "projection", requiresApproval: false },
  { id: "account.health.get", title: "Customer Health", profile: "runtime", category: "projection", requiresApproval: false },
  { id: "account.success_plan.get", title: "Account Success Plan", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "account.risks.list", title: "Account Risks", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "integration.list", title: "Integration Manager", profile: "runtime", category: "connector", requiresApproval: false },
  { id: "connector.catalog.list", title: "Connector Marketplace", profile: "runtime", category: "connector", requiresApproval: false },
  { id: "capability.activate", title: "Capability Activation", profile: "runtime", category: "capability", requiresApproval: true },
  { id: "mcp.pool.list", title: "Tenant MCP Pool", profile: "runtime", category: "tool", requiresApproval: false },
  { id: "host.connections.list", title: "Connected AI Hosts", profile: "runtime", category: "host_connector", requiresApproval: false },
  { id: "governance.approvals.list", title: "Approval Queue", profile: "runtime", category: "policy", requiresApproval: false },
  { id: "governance.approvals.decide", title: "Approval Decision", profile: "runtime", category: "policy", requiresApproval: true },
  { id: "twin.session.create", title: "Twin Home / Ask", profile: "runtime", category: "workflow", requiresApproval: false },
  { id: "twin.propose", title: "Twin Proposal", profile: "runtime", category: "workflow", requiresApproval: true },
  { id: "knowledge.search", title: "Knowledge Search", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "continuity.context.get", title: "Continuity Context", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "work.items.list", title: "Spine Work List", profile: "runtime", category: "tool", requiresApproval: false },
  { id: "work.items.create", title: "Create Spine Work", profile: "runtime", category: "tool", requiresApproval: false },
  { id: "actor.session.get", title: "One Auth Actor Scope", profile: "runtime", category: "internal_service", requiresApproval: false },
  { id: "workspace.discovery.get", title: "Workspace Discovery", profile: "runtime", category: "resource", requiresApproval: false },
  { id: "projection.profile.get", title: "Permitted Projection Profile", profile: "runtime", category: "projection", requiresApproval: false },
  { id: "schema.adaptive.get", title: "Adaptive Spine Schema State", profile: "runtime", category: "schema", requiresApproval: false },
  { id: "schema.adaptive.propagate", title: "Propagate Adaptive Spine Schema", profile: "runtime", category: "schema", requiresApproval: true },
];

export function createRegistryApi(client: SpineWorkspace, transport: GovernedTransport) {
  return {
    discover: (filter: { profile?: SdkRegistryProfile; category?: RegisteredCapabilityDescriptor["category"] } = {}) =>
      SDK_REGISTERED_CAPABILITIES.filter((cap) => {
        if (filter.profile && cap.profile !== filter.profile) return false;
        if (filter.category && cap.category !== filter.category) return false;
        return true;
      }),

    invoke: async <T = unknown>(capabilityId: string, input: Record<string, unknown> = {}): Promise<T> => {
      switch (capabilityId) {
        case "account.context.get":
        case "account.health.get":
        case "account.success_plan.get": {
          const accountId = String(input.accountId ?? input.entityId ?? "");
          if (!accountId) throw new Error(`${capabilityId} requires input.accountId`);
          return (await client.workspace.entity360(accountId)) as T;
        }
        case "account.portfolio.list":
        case "account.risks.list": {
          const department = String(input.department ?? "account-success");
          return (await client.workspace.compose(department)) as T;
        }
        case "integration.list":
          return (await client.integrations.list()) as T;
        case "connector.catalog.list":
          return (await client.connectors.catalog()) as T;
        case "capability.activate":
          return (await client.workspace.registerConnector({
            connector: String(input.connector ?? input.provider ?? ""),
          })) as T;
        case "mcp.pool.list":
          return (await client.mcp.pool()) as T;
        case "host.connections.list":
          return (await client.integrations.hostEstate()) as T;
        case "governance.approvals.list":
          return (await client.work.list()) as T;
        case "governance.approvals.decide": {
          const packageId = String(input.packageId ?? input.handoffId ?? "");
          const reason = typeof input.reason === "string" ? input.reason : undefined;
          return (
            input.decision === "reject"
              ? await client.execution.reject(packageId, reason)
              : await client.execution.approve(packageId, reason)
          ) as T;
        }
        case "twin.session.create":
          return (await client.twin.ask({
            query: String(input.query ?? input.question ?? "Summarize current workspace context"),
            ...(typeof input.accountId === "string" ? { accountId: input.accountId } : {}),
          })) as T;
        case "twin.propose":
          return (await client.twin.propose(String(input.workId ?? input.work_id ?? ""))) as T;
        case "knowledge.search":
          return (await client.knowledge.search({
            q: String(input.q ?? input.query ?? ""),
            limit: typeof input.limit === "number" ? input.limit : undefined,
          })) as T;
        case "continuity.context.get":
          return (await client.continuity.status()) as T;
        case "work.items.list":
          return (await client.work.list()) as T;
        case "work.items.create":
          return (await client.work.create({
            title: String(input.title ?? ""),
            objective: typeof input.objective === "string" ? input.objective : undefined,
          })) as T;
        case "actor.session.get":
          return (await client.session.actor()) as T;
        case "workspace.discovery.get":
          return (await client.workspace.discovery()) as T;
        case "projection.profile.get":
          return (await client.workspace.profile({
            projection: typeof input.projection === "string" ? input.projection : undefined,
            view: typeof input.view === "string" ? input.view : undefined,
          })) as T;
        case "schema.adaptive.get":
          return (await transport.request("/api/v1/onboarding/schema", {
            query: { provision: "base" },
          })) as T;
        case "schema.adaptive.propagate":
          return (await transport.request("/api/v1/onboarding/schema", {
            method: "POST",
            body: {
              action: "propagate",
              propagation: (input.propagation ?? input) as JsonBody,
            },
          })) as T;
        default:
          return (await client.capability.prepare(capabilityId, input as JsonBody)) as T;
      }
    },
  };
}
