import { describe, expect, it, vi } from "vitest";
import {
  CONSOLE_RESOURCE_CAPABILITY_MAP,
  PLATFORM_COMPONENT_CAPABILITY_BINDINGS,
  createPlatformCapabilityRuntime,
  getBindingForPlatformComponent,
  getBindingForPlatformRoute,
  resolveConsoleResourceCapability,
} from "./platform-capability-client";

describe("Platform UI Wireframe capability-registry client (Phase 5)", () => {
  it("maps all 11 Figma wireframe components and console resources to registered capability IDs", () => {
    expect(PLATFORM_COMPONENT_CAPABILITY_BINDINGS).toHaveLength(11);
    expect(getBindingForPlatformComponent("PlatformOverview")?.capabilityIds).toContain(
      "schema.adaptive.get"
    );
    expect(getBindingForPlatformComponent("IntegrationManager")?.capabilityIds).toContain(
      "integration.list"
    );
    expect(getBindingForPlatformComponent("ConnectorMarketplace")?.capabilityIds).toContain(
      "connector.catalog.list"
    );
    expect(getBindingForPlatformComponent("ManagedConnectors")?.capabilityIds).toContain(
      "host.connections.list"
    );
    expect(getBindingForPlatformComponent("ActivationManager")?.capabilityIds).toContain(
      "schema.adaptive.propagate"
    );
    expect(getBindingForPlatformComponent("McpPool")?.capabilityIds).toContain("mcp.pool.list");
    expect(getBindingForPlatformComponent("ApprovalQueue")?.capabilityIds).toContain(
      "governance.approvals.list"
    );
    expect(getBindingForPlatformRoute("/context/knowledge")?.component).toBe("KnowledgeBase");
    expect(getBindingForPlatformRoute("/context/continuity")?.component).toBe("MemoryConsole");

    expect(Object.keys(CONSOLE_RESOURCE_CAPABILITY_MAP)).toEqual([
      "context",
      "ecosystem",
      "mcp-servers",
      "workspace-schema",
      "route-catalogue",
      "knowledge-search",
    ]);
    expect(resolveConsoleResourceCapability("context", "GET")).toBe("workspace.discovery.get");
    expect(resolveConsoleResourceCapability("mcp-servers", "GET")).toBe("mcp.pool.list");
    expect(resolveConsoleResourceCapability("mcp-servers", "POST")).toBe("capability.activate");
    expect(resolveConsoleResourceCapability("workspace-schema", "GET")).toBe("schema.adaptive.get");
    expect(resolveConsoleResourceCapability("unknown", "GET")).toBeNull();
  });

  it("provisions identical initial Base Spine state and enforces component capability bindings", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ integrations: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    try {
      const runtime = createPlatformCapabilityRuntime({
        baseUrl: "https://gateway.spineworkspace.com",
        getAccessToken: () => "tok-1",
      });

      const baseA = runtime.getInitialBaseSpineState("tenant-a", "ws-a");
      const baseB = runtime.getInitialBaseSpineState("tenant-b", "ws-b");
      expect(baseA.entityTypes).toEqual(baseB.entityTypes);
      expect(baseA.adaptationStage).toBe("base_v1");

      await expect(
        runtime.invokeComponentCapability("IntegrationManager", "mcp.pool.list")
      ).rejects.toThrow(/not bound/);

      const result = await runtime.invokeComponentCapability<{ integrations: unknown[] }>(
        "IntegrationManager",
        "integration.list"
      );
      expect(result).toEqual({ integrations: [] });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
