// @vitest-environment jsdom
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ identity: vi.fn() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: state.identity }));

import { POST } from "./route";

const call = (provider = "slack") =>
  POST(new NextRequest(`https://app.test/api/connectors/${provider}/disconnect`, { method: "POST" }), {
    params: Promise.resolve({ provider }),
  });

afterEach(() => vi.clearAllMocks());

describe("connector disconnect", () => {
  it("refuses an unauthenticated principal with PRINCIPAL_REQUIRED", async () => {
    state.identity.mockResolvedValue({ status: 401, user: null });
    const response = await call();
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({ code: "PRINCIPAL_REQUIRED" });
  });

  it("fails closed with TENANT_REQUIRED for an authenticated principal, naming the provider", async () => {
    state.identity.mockResolvedValue({
      status: 200,
      user: { userId: "principal", tenantId: "org", needsTenantSelection: false, needsWorkProfile: false, workProfile: null },
    });
    const response = await call("hubspot");
    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ code: "TENANT_REQUIRED", provider: "hubspot" });
  });

  it("never authenticates against Supabase", async () => {
    state.identity.mockResolvedValue({ status: 401, user: null });
    await call();
    // The route asks the canonical session exactly once; a Supabase client would bypass this seam.
    expect(state.identity).toHaveBeenCalledTimes(1);
    expect(state.identity.mock.calls[0][0]).toBeInstanceOf(Headers);
  });
});
