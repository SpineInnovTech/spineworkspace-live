import { beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor, executeTwinIntent } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  executeTwinIntent: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor }));
vi.mock("@/lib/server/twin-runtime", () => ({ executeTwinIntent, getTwinRun: vi.fn(), listTwinRuns: vi.fn() }));

import { POST } from "./route";

const actor = { userId: "member-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };

function objective(headers: Record<string, string>) {
  return new Request("https://console.test/api/v1/twin", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({
      question: "Review this company",
      tenantId: "another-tenant",
      anchors: [{ id: "notes", label: "Notes", text: "Fixture context", source: "canonical", observedAt: "2026-11-09" }],
    }),
  });
}

describe("Twin Home objective boundary", () => {
  beforeEach(() => {
    resolveActor.mockReset().mockResolvedValue(actor);
    executeTwinIntent.mockReset().mockResolvedValue({ record: { persistence: "ephemeral" } });
  });

  it("blocks cross-origin browser requests before resolving an actor", async () => {
    const response = await POST(objective({ cookie: "iw_session=fixture", origin: "https://other.test" }));
    expect(response.status).toBe(403);
    expect(resolveActor).not.toHaveBeenCalled();
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });

  it("uses the server actor and labels browser evidence as user-supplied", async () => {
    const response = await POST(objective({ cookie: "iw_session=fixture", origin: "https://console.test" }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(executeTwinIntent).toHaveBeenCalledWith(actor, {
      question: "Review this company",
      intent: "chat",
      anchors: [{ id: "notes", label: "Notes", text: "Fixture context", source: "user" }],
    });
  });

  it("preserves explicit bearer requests and denies guest execution", async () => {
    const request = () => objective({ authorization: "Bearer fixture" });
    expect((await POST(request())).status).toBe(200);
    executeTwinIntent.mockClear();
    resolveActor.mockResolvedValue({ ...actor, profile: "guest" });
    expect((await POST(request())).status).toBe(403);
    expect(executeTwinIntent).not.toHaveBeenCalled();
  });
});
