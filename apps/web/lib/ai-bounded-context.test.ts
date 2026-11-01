import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchAiBoundedContext, fetchTwinOrientContext } from "./ai-bounded-context";

beforeEach(() => {
  vi.stubEnv("VERCEL", "1"); vi.stubEnv("GATEWAY_INTERNAL_URL", "http://gateway.private:8080/service");
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("AI bounded context private Gateway transport", () => {
  it.each(["ai", "twin"] as const)("forwards %s session, origin and bounded context request without bypassing a refusal", async (kind) => {
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      Response.json({ status: 403, body: { error: "CANVAS_SESSION_DENIED" } }, { status: 403 }));
    vi.stubGlobal("fetch", network);
    const incoming = new Headers({ cookie: "iw_session=actual-user-session", host: "[::1]:36859",
      "x-forwarded-host": "localhost:3000", "x-forwarded-proto": "http" });
    const result = kind === "ai" ? await fetchAiBoundedContext(incoming, "Explain this account") :
      await fetchTwinOrientContext(incoming, { tenantId: "fixture-tenant", entityId: "account-a", entityType: "account" });
    expect(result).toEqual({ status: "unauthenticated" });
    expect(network).toHaveBeenCalledOnce();
    const [target, init] = network.mock.calls[0];
    expect(String(target)).toBe("http://gateway.private:8080/service/api/v1/workspace/canvas");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer actual-user-session");
    expect(new Headers(init?.headers).get("x-request-origin")).toBe("http://localhost:3000");
    expect(JSON.parse(String(init?.body))).toMatchObject({ op: "context", body: { requestedScopes: expect.arrayContaining(["memory"]) } });
  });

  it("does not request context without a session", async () => {
    const network = vi.fn(); vi.stubGlobal("fetch", network);
    expect(await fetchAiBoundedContext(new Headers(), "Hello")).toEqual({ status: "unauthenticated" });
    expect(network).not.toHaveBeenCalled();
  });
});
