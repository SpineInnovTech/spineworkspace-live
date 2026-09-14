/**
 * Capability Resolver — precedence and authorization tests.
 *
 * These tests prove the architectural invariant:
 *   Host > Managed > IW-native > Unresolved
 *
 * And the critical authorization rule:
 *   Host authorization failure is TERMINAL — no fallthrough to managed/native.
 */

import { describe, it, expect } from "vitest";
import type {
  ActorContext,
  CapabilityIntent,
  SemanticCapability,
  ToolCapability,
} from "./contracts";
import {
  resolveCapability,
  PERMISSIVE_AUTH,
  denyForSource,
  type CapabilitySourceProvider,
  type AuthorizationChecker,
  type ResolveCapabilityInput,
  type SourceDiscovery,
  type CapabilitySource,
} from "./resolver";

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const SEMANTIC_CRM_UPDATE: SemanticCapability = {
  id: "sem_crm_account_update",
  domain: "crm",
  name: "account.update",
  description: "Update an account record",
  inputSchema: { type: "object" },
};

function makeTool(id: string, provider: string): ToolCapability {
  return {
    id,
    capabilityId: "sem_crm_account_update",
    provider,
    version: "1",
    connectionType: "native_oauth",
    operation: "update",
    inputSchema: { type: "object" },
    riskClass: "medium",
    reversibility: "compensatable",
    effectSignature: {
      kind: "entity_mutation",
      operation: "update",
      targetType: "account",
    },
    scopes: ["crm:write"],
    enabled: true,
  };
}

function makeDiscovery(
  source: CapabilitySource,
  provider: string,
): SourceDiscovery {
  return {
    source,
    provider,
    semanticCapability: SEMANTIC_CRM_UPDATE,
    toolCapability: makeTool(`tool_${source}_${provider}`, provider),
    connectionId: `conn_${source}_${provider}`,
    scopes: ["crm:write"],
    transport: source === "host" ? "host_api" : "mcp",
    handlerRef: `handler_${source}_${provider}`,
  };
}

const ACTOR: ActorContext = {
  actorId: "actor_001",
  actorType: "human",
  tenantId: "tenant_001",
  workspaceId: "ws_001",
  roles: ["sales_manager"],
  permissions: ["crm:write"],
};

const INTENT: CapabilityIntent = {
  capabilityId: "crm.account.update",
  input: { accountId: "acc_123", name: "Acme Corp" },
};

const CONTEXT: ResolveCapabilityInput["context"] = {
  correlationId: "corr_001",
  origin: "workbench",
};

function makeInput(overrides?: Partial<ResolveCapabilityInput>): ResolveCapabilityInput {
  return {
    tenantId: "tenant_001",
    workspaceId: "ws_001",
    actor: ACTOR,
    intent: INTENT,
    context: CONTEXT,
    ...overrides,
  };
}

function makeProvider(
  source: CapabilitySource,
  discoveries: SourceDiscovery[],
  priority: number = source === "host" ? 1 : source === "managed" ? 2 : 3,
): CapabilitySourceProvider {
  return {
    source,
    priority,
    async discover() {
      return discoveries;
    },
  };
}

function emptyProvider(source: CapabilitySource): CapabilitySourceProvider {
  return {
    source,
    priority: source === "host" ? 1 : source === "managed" ? 2 : 3,
    async discover() {
      return [];
    },
  };
}

// ---------------------------------------------------------------------------
// Test: Host selected when available
// ---------------------------------------------------------------------------

describe("CapabilityResolver", () => {
  describe("precedence", () => {
    it("selects host when available", async () => {
      const hostDiscovery = makeDiscovery("host", "salesforce");
      const managedDiscovery = makeDiscovery("managed", "pipedream");
      const nativeDiscovery = makeDiscovery("iw-native", "hubspot");

      const result = await resolveCapability(
        {
          providers: [
            makeProvider("iw-native", [nativeDiscovery]),
            makeProvider("host", [hostDiscovery]),
            makeProvider("managed", [managedDiscovery]),
          ],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if (!("resolved" in result) || !result.resolved) {
        throw new Error("Expected successful resolution");
      }
      expect(result.source).toBe("host");
      expect(result.provider).toBe("salesforce");
      expect(result.provenance.source).toBe("host");
    });

    it("selects managed when host unavailable", async () => {
      const managedDiscovery = makeDiscovery("managed", "pipedream");
      const nativeDiscovery = makeDiscovery("iw-native", "hubspot");

      const result = await resolveCapability(
        {
          providers: [
            emptyProvider("host"),
            makeProvider("managed", [managedDiscovery]),
            makeProvider("iw-native", [nativeDiscovery]),
          ],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if (!("resolved" in result) || !result.resolved) {
        throw new Error("Expected successful resolution");
      }
      expect(result.source).toBe("managed");
      expect(result.provider).toBe("pipedream");
    });

    it("selects iw-native when host and managed unavailable", async () => {
      const nativeDiscovery = makeDiscovery("iw-native", "hubspot");

      const result = await resolveCapability(
        {
          providers: [
            emptyProvider("host"),
            emptyProvider("managed"),
            makeProvider("iw-native", [nativeDiscovery]),
          ],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if (!("resolved" in result) || !result.resolved) {
        throw new Error("Expected successful resolution");
      }
      expect(result.source).toBe("iw-native");
      expect(result.provider).toBe("hubspot");
    });

    it("returns unresolved when no source has capability", async () => {
      const result = await resolveCapability(
        {
          providers: [
            emptyProvider("host"),
            emptyProvider("managed"),
            emptyProvider("iw-native"),
          ],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if ("resolved" in result) {
        expect(result.resolved).toBe(false);
        expect(result.reason).toBe("no_capability_found");
      }
    });
  });

  // -------------------------------------------------------------------------
  // Authorization: host denial is terminal
  // -------------------------------------------------------------------------

  describe("authorization", () => {
    it("host authorization failure is terminal — does NOT fall through to managed", async () => {
      const hostDiscovery = makeDiscovery("host", "salesforce");
      const managedDiscovery = makeDiscovery("managed", "pipedream");
      const nativeDiscovery = makeDiscovery("iw-native", "hubspot");

      // Host denies, managed and native would permit.
      // The resolver MUST return authorization_denied, NOT managed.
      const result = await resolveCapability(
        {
          providers: [
            makeProvider("host", [hostDiscovery]),
            makeProvider("managed", [managedDiscovery]),
            makeProvider("iw-native", [nativeDiscovery]),
          ],
          authorizationChecker: denyForSource("host"),
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if ("resolved" in result) {
        expect(result.resolved).toBe(false);
        expect(result.reason).toBe("authorization_denied");
        expect(result.source).toBe("host");
      }
    });

    it("same CapabilityIntent produces transport-independent governance contract", async () => {
      // Regardless of source, the resolved capability carries the same
      // semantic capability. Governance operates on the semantic contract,
      // not the transport.
      const hostDiscovery = makeDiscovery("host", "salesforce");
      const managedDiscovery = makeDiscovery("managed", "pipedream");

      const hostResult = await resolveCapability(
        {
          providers: [makeProvider("host", [hostDiscovery])],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      const managedResult = await resolveCapability(
        {
          providers: [emptyProvider("host"), makeProvider("managed", [managedDiscovery])],
          authorizationChecker: PERMISSIVE_AUTH,
        },
        makeInput(),
      );

      // Both should resolve successfully
      expect(hostResult).toHaveProperty("resolved");
      expect(managedResult).toHaveProperty("resolved");

      if (
        !("resolved" in hostResult) || !hostResult.resolved ||
        !("resolved" in managedResult) || !managedResult.resolved
      ) {
        throw new Error("Expected successful resolutions");
      }

      // Same semantic capability regardless of source
      expect(hostResult.resolved.semanticCapability.id).toBe(
        managedResult.resolved.semanticCapability.id,
      );
      expect(hostResult.resolved.semanticCapability.domain).toBe(
        managedResult.resolved.semanticCapability.domain,
      );

      // Different execution transports — that's expected
      expect(hostResult.execution.transport).not.toBe(
        managedResult.execution.transport,
      );

      // But both carry the same governance-relevant risk class
      expect(hostResult.resolved.toolCapability.riskClass).toBe(
        managedResult.resolved.toolCapability.riskClass,
      );
      expect(hostResult.resolved.toolCapability.reversibility).toBe(
        managedResult.resolved.toolCapability.reversibility,
      );
    });

    it("managed authorization failure falls through to iw-native", async () => {
      const managedDiscovery = makeDiscovery("managed", "pipedream");
      const nativeDiscovery = makeDiscovery("iw-native", "hubspot");

      // Managed denies, native permits. Fallthrough IS allowed for non-host sources.
      const result = await resolveCapability(
        {
          providers: [
            emptyProvider("host"),
            makeProvider("managed", [managedDiscovery]),
            makeProvider("iw-native", [nativeDiscovery]),
          ],
          authorizationChecker: denyForSource("managed"),
        },
        makeInput(),
      );

      expect(result).toHaveProperty("resolved");
      if (!("resolved" in result) || !result.resolved) {
        throw new Error("Expected iw-native fallback after managed denial");
      }
      expect(result.source).toBe("iw-native");
    });
  });
});
