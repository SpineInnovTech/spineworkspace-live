// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import type { McpInventorySnapshot } from "@spineworkspace/contracts";
import { McpInventoryPanel } from "./mcp-inventory-panel";
let root: Root,
  container: HTMLDivElement,
  data: McpInventorySnapshot,
  requests: { path: string; init?: RequestInit }[],
  respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  requests = [];
  data = {
    version: "mcp-inventory.v1",
    scope: { tenantId: "tenant-a", workspaceId: "workspace-a" },
    discoveryConfigured: true,
    execution: "dynamic_endpoint_adapter_unavailable",
    items: [
      {
        serverId: "server-a",
        name: "Company tools",
        url: "https://tools.example.com/mcp",
        revision: 1,
        state: "discovered",
        attempt: 1,
        snapshotHash: "a".repeat(64),
        reviewedHash: null,
        tools: [
          {
            name: "company_read",
            description: "<script>untrusted</script>",
            inputSchema: { type: "object" },
          },
        ],
        resources: [],
        prompts: [],
        lastError: null,
        updatedAt: "2026-11-10T12:00:00Z",
      },
    ],
  };
  respond = async () => Response.json({ scope: "scope-a", data });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init?: RequestInit) => {
      requests.push({ path, init });
      return respond(path, init);
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(canManage = true) {
  await act(async () =>
    root.render(
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <McpInventoryPanel
          scope="scope-a"
          canManage={canManage}
          servers={[{ id: "server-a", name: "Company tools" }]}
        />
      </SWRConfig>
    )
  );
}
function button(text: string) {
  const found = [...container.querySelectorAll("button")].find((item) => item.textContent === text);
  if (!found) throw new Error(`missing ${text}`);
  return found;
}
it("uses the console body while the tool inventory is loading", async () => {
  respond = () => new Promise(() => {});
  await render();
  const status = [...container.querySelectorAll('[role="status"]')].find((node) =>
    node.textContent?.includes("Reading tool inventory")
  );
  expect(status?.className).toContain("text-sm");
  expect(status?.className).toContain("leading-6");
});
it("renders untrusted tool metadata as text and names inventory versus execution readiness", async () => {
  await render();
  expect(container.textContent).toContain("company_read");
  const tool = [...container.querySelectorAll("strong")].find((item) => item.textContent === "company_read");
  expect(tool?.className).toContain("text-sm");
  expect(tool?.className).toContain("font-semibold");
  expect(tool?.className).toContain("leading-6");
  expect(container.textContent).toContain("governed invocation adapter");
  expect(container.querySelector("script")).toBeNull();
});
it("sends the reviewed snapshot and requires a separate read before confirming activation", async () => {
  await render();
  respond = async (_path, init) => {
    if (init?.method === "POST") {
      data.items[0] = {
        ...data.items[0],
        revision: 2,
        state: "active",
        reviewedHash: data.items[0].snapshotHash,
      };
      return Response.json({ scope: "scope-a", readbackRequired: true });
    }
    return Response.json({ scope: "scope-a", data });
  };
  await act(async () =>
    container.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click()
  );
  await act(async () => button("Activate reviewed inventory").click());
  const mutation = requests.find((item) => item.init?.method === "POST");
  expect(JSON.parse(mutation!.init!.body as string)).toEqual({
    revision: 1,
    snapshotHash: "a".repeat(64),
  });
  expect(requests.at(-1)?.init?.method).toBe("GET");
  expect(container.textContent).toContain("Readback confirms Company tools: active");
});
it("does not confirm a state mutation with a mismatched snapshot readback", async () => {
  await render();
  respond = async (_path, init) =>
    init?.method === "POST"
      ? Response.json({ scope: "scope-a", readbackRequired: true })
      : Response.json({ scope: "scope-a", data });
  await act(async () =>
    container.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click()
  );
  await act(async () => button("Activate reviewed inventory").click());
  expect(container.textContent).toContain("independent read did not confirm");
  expect(container.textContent).not.toContain("Readback confirms");
});
it.each([401, 403, 503])(
  "hides a saved success and private server name after a failed read %s",
  async (status) => {
    await render();
    respond = async (_path, init) => {
      if (init?.method === "POST") {
        data.items[0] = {
          ...data.items[0],
          revision: 2,
          state: "active",
          reviewedHash: data.items[0].snapshotHash,
        };
        return Response.json({ scope: "scope-a", readbackRequired: true });
      }
      return Response.json({ scope: "scope-a", data });
    };
    await act(async () =>
      container.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click()
    );
    await act(async () => button("Activate reviewed inventory").click());
    expect(container.textContent).toContain("Readback confirms Company tools: active");
    respond = async () => Response.json({ error: "unavailable" }, { status });
    await act(async () => button("Refresh tool inventory").click());
    expect(container.textContent).not.toContain("Readback confirms");
    expect(container.textContent).not.toContain("Company tools");
    data.items[0] = { ...data.items[0], revision: 3, state: "paused" };
    respond = async () => Response.json({ scope: "scope-a", data });
    await act(async () => button("Refresh tool inventory").click());
    expect(container.textContent).toContain("Company tools");
    expect(container.textContent).not.toContain("Readback confirms");
  }
);
it.each([401, 403, 503])("hides previous tool records after a failed read %s", async (status) => {
  await render();
  respond = async () => Response.json({ error: "unavailable" }, { status });
  await act(async () => button("Refresh tool inventory").click());
  expect(container.textContent).not.toContain("company_read");
  expect(container.textContent).toContain("Inventory unavailable");
});
it("disables discovery with a useful runtime explanation", async () => {
  data.items = [];
  data.discoveryConfigured = false;
  await render();
  expect(button("Discover tools").disabled).toBe(true);
  expect(container.textContent).toContain("operator-approved origin");
});
it("keeps mutations unavailable to readers", async () => {
  await render(false);
  expect(container.textContent).not.toContain("Activate reviewed inventory");
  expect(container.textContent).not.toContain("Revoke inventory");
});
