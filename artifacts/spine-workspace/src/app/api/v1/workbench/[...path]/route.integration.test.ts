import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET, POST } from "./route";

const GATEWAY = "http://127.0.0.1:8786";

let workbenchFetchMock: ReturnType<typeof vi.fn>;

function mockWorkbenchFetch() {
  workbenchFetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    const auth = init?.headers
      ? new Headers(init.headers as HeadersInit).get("authorization")
      : null;
    if (auth === "Bearer denied-token") {
      return new Response(JSON.stringify({ error: "projection_not_authorized" }), {
        status: 403,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/capabilities/twin.health-analysis/invoke")) {
      return new Response(
        JSON.stringify({
          status: "pending_approval",
          plan: { id: "wcp-test-plan", capability_id: "twin.health-analysis" },
        }),
        { status: 201, headers: { "content-type": "application/json" } }
      );
    }
    if (url.includes("/capability-plans/wcp-test-plan/approve")) {
      return new Response(
        JSON.stringify({ status: "reconciled", reconciled: true, verification: { state: "reconciled" } }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    return new Response(JSON.stringify({ error: "not_found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  });
  return workbenchFetchMock;
}

describe("POST /api/v1/workbench/[...path] (gateway forward)", () => {
  const prevGateway = process.env.IW_GATEWAY_URL;

  beforeEach(() => {
    process.env.IW_GATEWAY_URL = GATEWAY;
    vi.stubGlobal("fetch", mockWorkbenchFetch());
  });

  afterEach(() => {
    process.env.IW_GATEWAY_URL = prevGateway;
    vi.unstubAllGlobals();
  });

  it("forwards a read-only pending-action query with session authority and no browser caching", async () => {
    workbenchFetchMock.mockResolvedValueOnce(Response.json({ plans: [], truncated: false }));
    const res = await GET(new NextRequest("http://localhost:3000/api/v1/workbench/capability-plans?capabilityId=salesforce.account.update&viewId=accounts", {
      headers: { cookie: "iw_session=local-authorized", "x-user-id": "forged-user", "x-workspace-id": "forged-workspace" },
    }), { params: Promise.resolve({ path: ["capability-plans"] }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(workbenchFetchMock).toHaveBeenCalledWith(`${GATEWAY}/api/v1/workbench/capability-plans?capabilityId=salesforce.account.update&viewId=accounts`, expect.objectContaining({
      method: "GET", body: undefined, headers: { "Content-Type": "application/json", Authorization: "Bearer local-authorized" },
    }));
  });
  it("forwards invoke to gateway and returns pending plan", async () => {
    const req = new NextRequest("http://localhost:3000/api/v1/workbench/capabilities/twin.health-analysis/invoke", {
      method: "POST",
      headers: { cookie: "iw_session=local-authorized", "content-type": "application/json" },
      body: JSON.stringify({ input: { source: "test" } }),
    });
    const res = await POST(req, { params: Promise.resolve({ path: ["capabilities", "twin.health-analysis", "invoke"] }) });
    const body = (await res.json()) as { status?: string; plan?: { id?: string } };
    expect(res.status).toBe(201);
    expect(body.status).toBe("pending_approval");
    expect(body.plan?.id).toBe("wcp-test-plan");
    expect(workbenchFetchMock).toHaveBeenCalledWith(
      `${GATEWAY}/api/v1/workbench/capabilities/twin.health-analysis/invoke`,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer local-authorized",
        }),
      })
    );
  });

  it("forwards approve and propagates gateway 403", async () => {
    const req = new NextRequest(
      "http://localhost:3000/api/v1/workbench/capability-plans/wcp-test-plan/approve",
      {
        method: "POST",
        headers: { cookie: "iw_session=denied-token", "content-type": "application/json" },
        body: JSON.stringify({ confirmation: "approve" }),
      }
    );
    const res = await POST(req, {
      params: Promise.resolve({ path: ["capability-plans", "wcp-test-plan", "approve"] }),
    });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "projection_not_authorized" });
  });
});
