import { describe, expect, it } from "vitest";

import type {
  CapabilityRouteDescriptor,
  ConnectionBinding,
  SemanticCapability,
  ToolCapability,
} from "@integratewise/capability";
import {
  NeonCapabilityRegistryStore,
  type CapabilityToolRegistration,
  type NeonSqlFunction,
} from "./capability-registry-store";

interface Call {
  text: string;
  values: unknown[];
}

function fakeSql(rowsByTable: Record<string, Record<string, unknown>[]>) {
  const calls: Call[] = [];
  const sql: NeonSqlFunction = async (strings, ...values) => {
    const text = strings.join("?");
    calls.push({ text, values });
    if (/FROM platform\.semantic_capabilities/.test(text)) {
      return rowsByTable.semantic ?? [];
    }
    if (/FROM platform\.tool_capabilities/.test(text)) {
      return rowsByTable.tools ?? [];
    }
    if (/FROM platform\.capability_routes/.test(text)) {
      return rowsByTable.routes ?? [];
    }
    if (/FROM spine\.connection_binding/.test(text)) {
      return rowsByTable.bindings ?? [];
    }
    return [];
  };
  return { sql, calls };
}

const semantic: SemanticCapability = {
  id: "crm.account.update",
  domain: "crm",
  name: "Update account",
  description: "Update a customer account",
  inputSchema: { type: "object" },
  semanticIntent: "Update the account in its source system",
  evidenceRequirements: ["expected_effects"],
  policyRefs: ["policy.crm.write"],
};

const managedTool: ToolCapability = {
  id: "pipedream.salesforce.account.update@1",
  capabilityId: semantic.id,
  provider: "pipedream",
  version: "1",
  connectionType: "pipedream_connect",
  operation: "salesforce-account-update",
  inputSchema: { type: "object" },
  riskClass: "medium",
  reversibility: "compensatable",
  effectSignature: { kind: "crm_account", operation: "update", targetType: "account" },
  scopes: ["crm:write"],
  enabled: true,
  sourceKind: "managed",
  route: "connector",
  transport: "host_api",
};

const route: CapabilityRouteDescriptor = {
  capabilityId: semantic.id,
  connectionBindingId: "cnb_host_001",
  routeId: "route_host_account_update",
  toolOrActionName: "salesforce-account-update",
  transport: "mcp",
  riskClass: "external_write",
  requiresApproval: true,
  allowedRoles: ["sales_manager"],
  allowedTaskTypes: ["account_update"],
  estimatedCost: "low",
  latencyClass: "standard",
};

const binding: ConnectionBinding = {
  id: route.connectionBindingId,
  tenantId: "tenant_001",
  workspaceId: "workspace_001",
  host: "customer-host",
  provider: "salesforce",
  transport: "mcp",
  authorizationStatus: "active",
  grantedScopes: ["crm:write"],
  discoveredAt: "2026-09-14T09:00:00.000Z",
  capabilityVersion: "1",
  health: "healthy",
  policyRefs: ["policy.crm.write"],
};

describe("NeonCapabilityRegistryStore", () => {
  it("maps durable semantic, tool, route and binding rows into canonical contracts", async () => {
    const { sql } = fakeSql({
      semantic: [
        {
          id: semantic.id,
          domain: semantic.domain,
          name: semantic.name,
          description: semantic.description,
          input_schema: semantic.inputSchema,
          output_schema: null,
          semantic_intent: semantic.semanticIntent,
          evidence_requirements: semantic.evidenceRequirements,
          policy_refs: semantic.policyRefs,
        },
      ],
      tools: [
        {
          id: managedTool.id,
          capability_id: managedTool.capabilityId,
          provider: managedTool.provider,
          version: managedTool.version,
          connection_type: managedTool.connectionType,
          operation: managedTool.operation,
          input_schema: managedTool.inputSchema,
          output_schema: null,
          risk_class: managedTool.riskClass,
          reversibility: managedTool.reversibility,
          effect_signature: managedTool.effectSignature,
          scopes: managedTool.scopes,
          enabled: true,
          route: managedTool.route,
          transport: managedTool.transport,
          source_kind: managedTool.sourceKind,
        },
      ],
      routes: [
        {
          route_id: route.routeId,
          tenant_id: binding.tenantId,
          workspace_id: binding.workspaceId,
          capability_id: route.capabilityId,
          connection_binding_id: route.connectionBindingId,
          tool_or_action_name: route.toolOrActionName,
          transport: route.transport,
          risk_class: route.riskClass,
          requires_approval: route.requiresApproval,
          allowed_roles: route.allowedRoles,
          allowed_task_types: route.allowedTaskTypes,
          estimated_cost: route.estimatedCost,
          latency_class: route.latencyClass,
        },
      ],
      bindings: [
        {
          id: binding.id,
          tenant_id: binding.tenantId,
          workspace_id: binding.workspaceId,
          host: binding.host,
          provider: binding.provider,
          transport: binding.transport,
          authorization_status: binding.authorizationStatus,
          granted_scopes: binding.grantedScopes,
          discovered_at: binding.discoveredAt,
          expires_at: null,
          capability_version: binding.capabilityVersion,
          health: binding.health,
          policy_refs: binding.policyRefs,
        },
      ],
    });
    const store = new NeonCapabilityRegistryStore(sql);

    await expect(store.getSemantic(semantic.id)).resolves.toMatchObject(semantic);
    await expect(store.listTools(semantic.id)).resolves.toEqual([managedTool]);
    await expect(
      store.listRoutes({
        tenantId: binding.tenantId,
        workspaceId: binding.workspaceId,
        capabilityId: semantic.id,
      })
    ).resolves.toEqual([route]);
    await expect(
      store.listBindings({
        tenantId: binding.tenantId,
        workspaceId: binding.workspaceId,
        capabilityId: semantic.id,
      })
    ).resolves.toEqual([binding]);
  });

  it("forces newly discovered mutating tools disabled until explicitly approved", async () => {
    const { sql, calls } = fakeSql({});
    const store = new NeonCapabilityRegistryStore(sql);
    const registration: CapabilityToolRegistration = {
      sourceKind: "managed",
      registrationOrigin: "discovered",
      reviewStatus: "pending",
    };

    await store.upsertTool(managedTool, registration);

    const write = calls.find((call) => /INSERT INTO platform\.tool_capabilities/.test(call.text));
    expect(write).toBeDefined();
    expect(write?.values).toContain(false);
    expect(write?.values).not.toContain("approved");
  });

  it("persists route policy without persisting provider credentials", async () => {
    const { sql, calls } = fakeSql({});
    const store = new NeonCapabilityRegistryStore(sql);

    await store.upsertRoute(route, binding.tenantId, binding.workspaceId);

    const write = calls.find((call) => /INSERT INTO platform\.capability_routes/.test(call.text));
    expect(write).toBeDefined();
    expect(write?.values).toContain(route.connectionBindingId);
    expect(write?.text.toLowerCase()).not.toContain("token");
    expect(write?.text.toLowerCase()).not.toContain("credential");
  });

  it("reads ConnectionBinding from canonical Spine but exposes no binding write method", async () => {
    const { sql, calls } = fakeSql({ bindings: [] });
    const store = new NeonCapabilityRegistryStore(sql);

    await store.listBindings({ tenantId: "tenant_001", workspaceId: "workspace_001" });

    const read = calls.find((call) => /FROM spine\.connection_binding/.test(call.text));
    expect(read?.text).toMatch(/tenant_id\s*=\s*\?/);
    expect(read?.text).toMatch(/workspace_id\s*=\s*\?/);
    expect("upsertBinding" in store).toBe(false);
    expect("revokeBinding" in store).toBe(false);
  });
});
