import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

import {
  ONBOARDING_COOKIE,
  encodeOnboardingState,
} from "@/lib/onboarding/server-state";

vi.mock("@/lib/trace", () => ({ traceHeaders: () => ({ "x-correlation-id": "corr-int" }) }));

import { POST } from "./route";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

async function signedPost(connectorId: string) {
  const cookie = await encodeOnboardingState({
    v: 1,
    tenantId: "iw-customer-zero",
    steps: { connect: { completed: false, skipped: false } },
    profile: {
      name: "Operator",
      email: "operator@test.local",
      role: "sales-lead",
      department: "sales",
      industry: "saas",
    },
    completed: true,
    updatedAt: new Date().toISOString(),
  });

  return new NextRequest("https://app.spineworkspace.com/api/onboarding/connectors", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: `${ONBOARDING_COOKIE}=${cookie}`,
    },
    body: JSON.stringify({ connectorId }),
  });
}

describe("POST /api/onboarding/connectors (signed cookie integration)", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    process.env.IW_GATEWAY_URL = "http://127.0.0.1:8786";
  });

  it("reads tenant from signed cookie and normalizes mock gateway session_token", async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          session_token: "mock-nango-session-gmail",
          integration_id: "google-mail",
          expires_at: "2026-10-03T12:00:00.000Z",
        }),
        { status: 200 }
      )
    );

    const res = await POST((await signedPost("gmail")) as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.token).toBe("mock-nango-session-gmail");
    expect(body.integration_id).toBe("google-mail");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://127.0.0.1:8786/api/v1/workspace/connectors/nango-session",
      expect.objectContaining({
        headers: expect.objectContaining({ "x-tenant-id": "iw-customer-zero" }),
      })
    );
  });
});
