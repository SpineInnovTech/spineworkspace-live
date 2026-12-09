// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { McpClientsPanel } from "./mcp-clients-panel";

const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const snapshot = {
  version: "mcp-inventory.v1",
  scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId },
  discoveryConfigured: true,
  execution: "dynamic_endpoint_adapter_unavailable",
  items: [
    {
      serverId: "server-1",
      name: "Fixtures MCP",
      url: "https://mcp.example.com/mcp",
      revision: 3,
      state: "active",
      attempt: 1,
      snapshotHash: "a".repeat(64),
      reviewedHash: null,
      tools: [{ name: "fixture_tool", description: "Reads fixtures", inputSchema: {} }],
      resources: [],
      prompts: [],
      lastError: null,
      updatedAt: "2026-12-08T10:00:00.000Z",
    },
  ],
  provisioningBindings: [
    {
      version: "provisioning-binding.v1",
      bindingId: "binding-1",
      bindingVersion: 2,
      resourceId: "server-1",
      resourceKind: "mcp",
      provisioner: "mcp_inventory",
      authority: {
        scope: "workspace",
        targetId: "workspace-a",
        tenantId: "tenant-a",
        workspaceId: "workspace-a",
        principalId: "actor-a",
        environmentId: null,
      },
      workflowState: "active",
      facts: [
        { dimension: "registered", state: "confirmed", source: "mcp-inventory", observedAt: "2026-12-08T10:00:00.000Z", reason: null },
        { dimension: "authorized", state: "pending", source: null, observedAt: null, reason: null },
      ],
      auditReference: "audit-1",
      updatedAt: "2026-12-08T10:00:00.000Z",
    },
  ],
};
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, respond: () => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.appendChild(container);
  root = createRoot(container); cache = new Map();
  respond = async () => Response.json({ scope: boardScopeKey(scope), data: snapshot });
  vi.stubGlobal("fetch", vi.fn(() => respond()));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
async function render() {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
      <McpClientsPanel scope={boardScopeKey(scope)} />
    </SWRConfig>
  ));
}
it("shows registered client connections and their connector bindings with raw fact states", async () => {
  await render();
  expect(container.textContent).toContain("Fixtures MCP");
  expect(container.textContent).toContain("https://mcp.example.com/mcp");
  expect(container.textContent).toContain("1 tools");
  expect(container.textContent).toContain("binding-1");
  expect(container.textContent).toContain("workspace on workspace-a");
  expect(container.textContent).toContain("registered: confirmed");
  expect(container.textContent).toContain("authorized: pending");
  expect(container.textContent).toContain("Consent happens in the host");
});
it("keeps honest empty states and refuses to show state when the inventory cannot be verified", async () => {
  const empty = { ...snapshot, items: [], provisioningBindings: [] };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data: empty });
  await render();
  expect(container.textContent).toContain("No MCP client connections are registered");
  expect(container.textContent).toContain("No connector bindings are recorded");
  await act(async () => root.unmount());
  root = createRoot(container); cache = new Map();
  respond = async () => Response.json({ error: "mcp_owner_unavailable" }, { status: 503 });
  await render();
  expect(container.textContent).toContain("MCP inventory unavailable");
  expect(container.textContent).not.toContain("Fixtures MCP");
});
