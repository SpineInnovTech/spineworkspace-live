import { describe, expect, it, vi, afterEach } from "vitest";

import { installActorGatewayDouble } from "@/lib/capability/test-actor-gateway";

import { encodeOnboardingState } from "@/lib/onboarding/server-state";

process.env.GOVERN_SERVICE_SECRET = "svc-secret-test";
process.env.GOVERN_URL = "https://govern.test";

import { POST } from "./route";

async function onboardingCookie(role = "Manager") {
  const value = await encodeOnboardingState({
    tenantId: "tenant_test",
    steps: {},
    profile: { name: "Test", email: "test@example.com", role, department: "sales" },
    completed: true,
  });
  return `iw_session=test-session-${role}; iw_onboarding=${value}`;
}

describe("Capability Prepare BFF", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("returns 401 when no session is present", async () => {
    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/prepare", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          capability_id: "crm.account.update",
          expected_effects: [{ description: "Update account" }],
        }),
      })
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: "Authentication required to prepare actions",
    });
  });

  it("proxies a canonical prepare body to Govern with actor headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          execution_plan: { id: "xpl_1" },
          governance_decision: { id: "gdc_1", decision: "approval_required" },
        }),
        { status: 201 }
      )
    );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/prepare", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({
          capability_id: "crm.account.update",
          input: { accountId: "001", fields: { Status: "Active" } },
          expected_effects: [
            {
              description: "Account status is Active",
              targetId: "001",
              assertions: { Status: "Active" },
            },
          ],
          work_id: "wrk_1",
          entity_id: "ent_1",
          entity_type: "account",
          idempotency_key: "idem_1",
          correlation_id: "cor_1",
        }),
      })
    );

    expect(response.status).toBe(201);
    const json = (await response.json()) as Record<string, unknown>;
    expect(json.success).toBe(true);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://govern.test/v1/capability/prepare");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-actor-id"]).toBe("usr_test@example.com");
    expect(headers["x-actor-type"]).toBe("human");
    expect(headers["x-actor-roles"]).toBe("Manager");
    expect(headers["x-actor-permissions"]).toContain("capability.execute");
    expect(headers["x-tenant-id"]).toBe("tenant_test");
    expect(headers["x-workspace-id"]).toBe("tenant_test");
    expect(headers["x-service-secret"]).toBe("svc-secret-test");
    expect(headers["x-correlation-id"]).toBe("cor_1");

    const body = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(body.capability_id).toBe("crm.account.update");
    expect(body.origin).toBe("workbench");
    expect(body.work_id).toBe("wrk_1");
    expect(body.idempotency_key).toBe("idem_1");
  });

  it("validates required fields before calling Govern", async () => {
    const fetchMock = vi.fn();
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/prepare", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie(),
        },
        body: JSON.stringify({ capability_id: "crm.account.update" }),
      })
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("surfaces a Member role denial through Govern when no execute permission", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          result: { state: "failed", reasonCodes: ["actor_missing_permission"] },
        }),
        { status: 409 }
      )
    );
    installActorGatewayDouble(fetchMock);

    const response = await POST(
      new Request("https://app.spineworkspace.com/api/capability/prepare", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: await onboardingCookie("Member"),
        },
        body: JSON.stringify({
          capability_id: "crm.account.update",
          expected_effects: [{ description: "Update account" }],
        }),
      })
    );

    const headers = (fetchMock.mock.calls[0][1] as RequestInit).headers as Record<string, string>;
    expect(headers["x-actor-roles"]).toBe("Member");
    expect(headers["x-actor-permissions"]).toBe("work:read,work:write,twin:ask");
    expect(response.status).toBe(409);
  });
  it.each(["", "   ", "not-a-url", "file:///tmp/govern"])("requires an explicit valid Govern endpoint before sending service credentials: %s", async (endpoint) => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("VITEST", "");
    vi.stubEnv("GOVERN_SERVICE_SECRET", "test-service-assertion");
    vi.stubEnv("GOVERN_URL", endpoint);
    const remote = vi.fn();
    installActorGatewayDouble(remote);
    const response = await POST(new Request("https://app.spineworkspace.com/api/capability/prepare", {
      method: "POST", headers: { "content-type": "application/json", cookie: await onboardingCookie("Owner") },
      body: JSON.stringify({ capability_id: "crm.account.update", expected_effects: [{ description: "Update account" }] }),
    }) as any);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "governance_endpoint_unconfigured" });
    expect(remote).not.toHaveBeenCalled();
  });

});
