import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { handleMarketplaceActivatePost } from "./activate-handler";

const bearer = "Bearer test-user-session";
const actor = {
  actor_id: "person-verified",
  actor_type: "human",
  tenant_id: "tenant-verified",
  workspace_id: "workspace-verified",
  roles: ["member"],
};
const installation = {
  channel: "notion",
  externalInstallationId: "external-installation",
  externalTeamId: "external-team",
  requestedScopes: ["pages:read"],
  returnUrl: "https://app.spineworkspace.com/onboarding/welcome",
};
const receipt = {
  installationId: "installation-verified",
  installationAttemptId: "attempt-verified",
  nextStep: "identity_required",
  continueUrl: installation.returnUrl,
};

type Call = { path: string; method: string; headers: Headers; body: unknown };
let calls: Call[];
let actorResponse: () => Response;
let upstream: (call: Call) => Response;

beforeEach(() => {
  calls = [];
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.example.test");
  vi.stubEnv("IW_INTERNAL_API_KEY", "internal-key-must-never-be-used");
  actorResponse = () => Response.json(actor);
  upstream = () => Response.json({ error: "unexpected_request" }, { status: 500 });
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const call: Call = {
      path: new URL(input instanceof Request ? input.url : String(input)).pathname,
      method: init?.method ?? "GET",
      headers: new Headers(init?.headers),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);
    return call.path === "/api/v1/workbench/actor" ? actorResponse() : upstream(call);
  }));
});

afterEach(() => {
  // A real internal key being configured must never create an alternative path.
  for (const call of calls) {
    expect(call.headers.get("authorization")).toBe(bearer);
    expect(call.path).not.toBe("/api/v1/spine/connections");
    expect(call.path).not.toBe("/api/v1/onboarding/workspace");
  }
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function request(body: unknown, authenticated = true) {
  return new NextRequest("https://app.spineworkspace.com/api/marketplace/activate", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-tenant-id": "tenant-attacker",
      ...(authenticated ? { cookie: "iw_session=test-user-session" } : {}),
    },
    body: JSON.stringify(body),
  });
}

describe("Marketplace activation authority", () => {
  it("rejects missing credentials before any lookup or write", async () => {
    const response = await handleMarketplaceActivatePost(request(installation, false));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "authentication_required" });
    expect(calls).toEqual([]);
  });

  it.each([401, 403, 503])("stops after an unresolved actor (%s), without provisioning or decoding an identity", async (status) => {
    actorResponse = () => Response.json({ error: "actor_refused" }, { status });
    const response = await handleMarketplaceActivatePost(request(installation));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "session_not_resolved" });
    expect(calls.map((call) => call.path)).toEqual(["/api/v1/workbench/actor"]);
  });

  it("starts only the governed installer with verified tenant and the user's bearer", async () => {
    upstream = () => Response.json(receipt, { status: 201 });
    const response = await handleMarketplaceActivatePost(request({
      ...installation,
      tenantId: "tenant-attacker",
      tenantSlug: "tenant-attacker",
      actorId: "attacker",
      credentialRef: "attacker-credential",
    }));
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      ...receipt,
      tenantId: actor.tenant_id,
      next: "/onboarding/welcome?source=marketplace&channel=notion&installation=installation-verified",
    });
    expect(calls.map(({ method, path }) => [method, path])).toEqual([
      ["GET", "/api/v1/workbench/actor"],
      ["POST", "/api/v1/marketplace/installations"],
    ]);
    expect(calls[0].headers.get("x-tenant-id")).toBeNull();
    expect(calls[1].headers.get("x-tenant-id")).toBe(actor.tenant_id);
    expect(calls[1].body).toEqual(installation);
  });

  it.each([401, 403, 503])("preserves installer failure %s without a substitute write", async (status) => {
    upstream = () => Response.json({ error: "installer_refused" }, { status });
    const response = await handleMarketplaceActivatePost(request(installation));
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: "installer_refused" });
    expect(calls).toHaveLength(2);
  });

  it.each([null, {}, { nextStep: "identity_required", continueUrl: installation.returnUrl }])("does not invent an installation from an invalid success receipt: %j", async (body) => {
    upstream = () => Response.json(body, { status: 201 });
    const response = await handleMarketplaceActivatePost(request(installation));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "invalid_installation_response" });
    expect(calls).toHaveLength(2);
  });

  it("does not fabricate an app install from a catalog ID", async () => {
    const response = await handleMarketplaceActivatePost(request({ appId: "notion" }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: "governed_installation_required" });
    expect(calls).toHaveLength(1);
  });

  it.each([401, 403, 404, 503])("preserves connector lookup failure %s without switching authority", async (status) => {
    upstream = () => Response.json({ error: "connection_unavailable" }, { status });
    const response = await handleMarketplaceActivatePost(request({ connectorId: "notion" }));
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: "connection_unavailable" });
    expect(calls.map(({ method, path }) => [method, path])).toEqual([
      ["GET", "/api/v1/workbench/actor"], ["GET", "/api/v1/integrations/notion"],
    ]);
    expect(calls[1].headers.get("x-tenant-id")).toBe(actor.tenant_id);
  });

  it.each([
    { status: "not_connected" },
    { status: "expired", connection_id: "old-connection" },
    { status: "connected" },
    { status: "connected", connection_id: " " },
    { reuse: true, connection_id: "unconfirmed-connection" },
    null,
  ])("does not turn incomplete connection evidence into an activation: %j", async (body) => {
    upstream = () => Response.json(body);
    const response = await handleMarketplaceActivatePost(request({ connectorId: "notion" }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: "governed_installation_required" });
    expect(calls).toHaveLength(2);
  });

  it.each(["connected", "active"])("reports an existing %s connection without claiming activation or capability authorization", async (status) => {
    upstream = () => Response.json({ status, connection_id: "host:notion:verified", origin: "managed" });
    const response = await handleMarketplaceActivatePost(request({ connectorId: "notion" }));
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toMatchObject({
      reused: true,
      activationPerformed: false,
      tenantId: actor.tenant_id,
      connection: { id: "host:notion:verified", provider: "notion", status, origin: "managed" },
    });
    expect(result.message).toContain("still requires authorization");
    expect(result).not.toHaveProperty("install");
    expect(result).not.toHaveProperty("resolution_path");
    expect(calls).toHaveLength(2);
  });

  it.each([null, [], "invalid", { channel: "unsupported", appId: "notion" }, { channel: "notion" }])("rejects invalid activation input: %j", async (body) => {
    const response = await handleMarketplaceActivatePost(request(body));
    expect(response.status).toBe(400);
    expect(calls).toHaveLength(1);
  });
});
