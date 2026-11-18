import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));

import { GET, POST } from "./route";

const actor = { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const grantId = "11111111-1111-4111-8111-111111111111";
const cases = [
  { label: "grant list", method: "GET", segments: [], query: "" },
  { label: "grant status", method: "GET", segments: [grantId, "status"], query: "" },
  { label: "Work readback", method: "GET", segments: [grantId, "resume"], query: "?workId=work-a&planId=xpl_a" },
  { label: "grant creation", method: "POST", segments: [], query: "" },
  { label: "intake", method: "POST", segments: [grantId, "intake"], query: "" },
  { label: "revocation", method: "POST", segments: [grantId, "revoke"], query: "" },
  { label: "plan preparation", method: "POST", segments: [grantId, "prepare"], query: "" },
  { label: "approval", method: "POST", segments: [grantId, "approve"], query: "" },
] as const;

function request(item: typeof cases[number]) {
  return new Request(`https://platform.test/api/v1/integration-manager/hubspot-company-grants/${item.segments.join("/")}${item.query}`, {
    method: item.method,
    headers: {
      origin: "https://platform.test", "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      "x-tenant-id": "forged-tenant", "x-expected-workspace-id": "forged-workspace",
    },
    ...(item.method === "POST" ? { body: "{}" } : {}),
  });
}

function call(item: typeof cases[number], input = request(item)) {
  const route = { params: Promise.resolve({ segments: [...item.segments] }) };
  return item.method === "GET" ? GET(input, route) : POST(input, route);
}

beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
});
afterEach(() => vi.unstubAllGlobals());

it.each(cases)("forwards $label only with the verified displayed workspace", async (item) => {
  const fetcher = vi.fn(async () => Response.json({ state: "fixture" }));
  vi.stubGlobal("fetch", fetcher);
  const response = await call(item);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(fetcher).toHaveBeenCalledWith(
    expect.stringContaining("https://gateway.test/api/v1/managed-connection-intents/hubspot/company-grants"),
    expect.objectContaining({
      method: item.method,
      headers: {
        authorization: "Bearer verified-session", "content-type": "application/json",
        "x-tenant-id": "tenant-a", "x-expected-workspace-id": "workspace-a",
        "x-correlation-id": response.headers.get("x-correlation-id"),
      },
    }),
  );
});

it.each(["userId", "tenantId", "workspaceId"])("rejects every grant operation after the displayed %s changes", async (field) => {
  resolveActor.mockResolvedValue({ ...actor, [field]: "new-selection" });
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  for (const item of cases) expect((await call(item)).status).toBe(409);
  expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  expect(fetcher).not.toHaveBeenCalled();
});

it.each(cases)("requires displayed scope for $label", async (item) => {
  const input = request(item);
  input.headers.delete(BOARD_SCOPE_HEADER);
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await call(item, input)).status).toBe(409);
  expect(fetcher).not.toHaveBeenCalled();
});

it("still rejects cross-origin mutations even with a matching scope", async () => {
  const input = request(cases.find((item) => item.label === "grant creation")!);
  input.headers.set("origin", "https://other.test");
  expect((await call(cases.find((item) => item.label === "grant creation")!, input)).status).toBe(403);
  expect(resolveActor).not.toHaveBeenCalled();
});
