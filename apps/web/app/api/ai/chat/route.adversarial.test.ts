import { describe, it, expect, vi } from "vitest";
const { context, discover } = vi.hoisted(() => ({ context: vi.fn(), discover: vi.fn() }));
vi.mock("@/lib/ai-bounded-context", () => ({ fetchAiBoundedContext: context }));
vi.mock("@/lib/ai-model-discovery", () => ({ discoverAvailableModelRoutes: discover }));
import { POST } from "./route";
describe("chat cannot accept client identity", () => {
  it.each(["tenantId", "tenant_id", "workspaceId", "workspace_id", "role", "roles", "department", "admin", "permissions"])("rejects %s before context or discovery", async field => {
    const response = await POST(new Request("https://app.spineworkspace.com/api/ai/chat", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: "hello", [field]: "forged" }),
    }));
    expect(response.status).toBe(403); expect(await response.json()).toMatchObject({ error: "UNTRUSTED_IDENTITY_REJECTED", field });
    expect(context).not.toHaveBeenCalled(); expect(discover).not.toHaveBeenCalled();
  });
});
