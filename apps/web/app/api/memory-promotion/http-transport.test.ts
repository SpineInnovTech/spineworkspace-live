import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as pending } from "./pending/route";
import { GET as approved } from "./approved/route";
import { POST as decision } from "./decision/route";

beforeEach(() => {
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080");
  vi.stubEnv("NEXT_PHASE", undefined);
  vi.stubEnv("IW_GATEWAY_URL", "https://must-not-use-public.example");
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

function gatewayDouble(status = 200) {
  const reviews: Array<{ url: URL; init: RequestInit | undefined }> = [];
  const network = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    expect(url.origin).toBe("http://gateway.private:8080");
    const headers = new Headers(init?.headers);
    expect(headers.get("authorization")).toBe("Bearer actual-user-session");
    if (url.pathname === "/api/v1/workbench/actor") {
      expect(headers.get("x-tenant-id")).toBeNull(); // browser-asserted tenant is ignored
      return Response.json({ actor_id: "verified-reviewer", actor_type: "human", tenant_id: "verified-tenant",
        workspace_id: "verified-workspace", roles: ["Owner"] });
    }
    reviews.push({ url, init });
    expect(headers.get("x-tenant-id")).toBe("verified-tenant");
    expect(headers.get("x-request-origin")).toBe("https://app.spineworkspace.com");
    return Response.json(status === 200 ? { data: [] } : { error: "reviewer_not_permitted" }, { status });
  });
  vi.stubGlobal("fetch", network);
  return { reviews, network };
}

const headers = { cookie: "iw_session=actual-user-session", "x-tenant-id": "forged-browser-tenant" };

describe("Memory review BFF over private Vercel HTTP", () => {
  it.each(["pending", "approved"] as const)("forwards a real session and verified tenant for %s", async (kind) => {
    const { reviews } = gatewayDouble();
    const request = new NextRequest(`https://app.spineworkspace.com/api/memory-promotion/${kind}?entity_id=account%2Fa&limit=10`, { headers });
    const response = await (kind === "pending" ? pending(request) : approved(request));
    expect(response.status).toBe(200);
    expect(reviews).toHaveLength(1);
    expect(reviews[0].url.pathname).toBe(`/api/v1/workspace/memory-review/${kind}`);
    if (kind === "approved") expect(reviews[0].url.search).toBe("?entity_id=account%2Fa&limit=10");
  });

  it("sends only the decision payload and preserves the Gateway's refusal", async () => {
    const { reviews } = gatewayDouble(403);
    const response = await decision(new NextRequest("https://app.spineworkspace.com/api/memory-promotion/decision", {
      method: "POST", headers, body: JSON.stringify({ memory_id: "candidate", decision: "approve", reason: "Reviewed", reviewer_id: "forged-reviewer" }),
    }));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "reviewer_not_permitted" });
    expect(JSON.parse(String(reviews[0].init?.body))).toEqual({ memory_id: "candidate", decision: "approve", reason: "Reviewed" });
  });

  it("does not attempt identity or review calls without the private runtime binding", async () => {
    vi.stubEnv("GATEWAY_INTERNAL_URL", undefined);
    const { network } = gatewayDouble();
    const response = await pending(new NextRequest("https://app.spineworkspace.com/api/memory-promotion/pending", { headers }));
    expect(response.status).toBe(401);
    expect(network).not.toHaveBeenCalled();
  });
});
