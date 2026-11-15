import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { decodeOnboardingState } = vi.hoisted(() => ({
  decodeOnboardingState: vi.fn(),
}));

vi.mock("@/lib/onboarding/server-state", () => ({
  ONBOARDING_COOKIE: "iw_onboarding",
  decodeOnboardingState,
}));
vi.mock("@/lib/trace", () => ({ traceHeaders: () => ({ "x-correlation-id": "corr-test" }) }));

import { POST } from "./route";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

function post(connectorId: string) {
  return new NextRequest("https://app.spineworkspace.com/api/onboarding/connectors", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: "iw_onboarding=signed",
    },
    body: JSON.stringify({ connectorId }),
  });
}

describe("POST /api/onboarding/connectors", () => {
  beforeEach(() => {
    decodeOnboardingState.mockReset();
    fetchMock.mockReset();
    process.env.IW_GATEWAY_URL = "https://api.spineworkspace.com";
  });

  it("requires onboarding tenant context", async () => {
    decodeOnboardingState.mockResolvedValue(null);
    const res = await POST(post("gmail") as never);
    expect(res.status).toBe(409);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("maps connector session_token to token for Nango Connect UI", async () => {
    decodeOnboardingState.mockResolvedValue({ tenantId: "iw-customer-zero" });
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          session_token: "nango-session-abc",
          integration_id: "google-mail",
          expires_at: "2026-10-03T11:00:00.000Z",
        }),
        { status: 200 }
      )
    );

    const res = await POST(post("gmail") as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.token).toBe("nango-session-abc");
    expect(body.integration_id).toBe("google-mail");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.spineworkspace.com/api/v1/workspace/connectors/nango-session",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({ "x-tenant-id": "iw-customer-zero" }),
        body: JSON.stringify({ connector_id: "gmail" }),
      })
    );
  });

  it("passes through token when gateway already normalized", async () => {
    decodeOnboardingState.mockResolvedValue({ tenantId: "iw-customer-zero" });
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ token: "already-normalized" }), { status: 200 })
    );

    const res = await POST(post("pipedrive-openapi") as never);
    expect(res.status).toBe(200);
    expect((await res.json()).token).toBe("already-normalized");
  });
});
