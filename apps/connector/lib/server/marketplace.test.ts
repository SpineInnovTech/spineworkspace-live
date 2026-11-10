import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveIdentity } from "./marketplace";
import { GET, POST } from "../../app/api/connections/route";
import { POST as authorize } from "../../app/api/connections/[connectionId]/consumers/route";
import { POST as revoke } from "../../app/api/connections/[connectionId]/revoke/route";

const forgedHeaders = {
  "x-tenant-id": "foreign-tenant",
  "x-actor-id": "foreign-admin",
  "x-workspace-id": "foreign-workspace",
  "x-internal-auth": "forged-internal-key",
  authorization: "Bearer forged-session",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function developmentFixture() {
  vi.stubEnv("CONNECTOR_DEV_TENANT_ID", "local-tenant");
  vi.stubEnv("CONNECTOR_DEV_ACTOR_ID", "local-actor");
  vi.stubEnv("CONNECTOR_DEV_WORKSPACE_ID", "local-workspace");
}

describe("legacy Connector identity boundary", () => {
  it.each(["production", "test", undefined])("refuses headers and fixture overrides in %s", (mode) => {
    vi.stubEnv("NODE_ENV", mode);
    developmentFixture();
    expect(resolveIdentity(new Headers(forgedHeaders))).toBeNull();
  });

  it("uses only the explicitly configured local fixture in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    developmentFixture();
    expect(resolveIdentity(new Headers(forgedHeaders))).toEqual({
      tenantId: "local-tenant", actorId: "local-actor", workspaceId: "local-workspace",
      developmentOverride: true,
    });
  });

  it("does not derive a missing development actor from request headers", () => {
    vi.stubEnv("NODE_ENV", "development");
    developmentFixture();
    vi.stubEnv("CONNECTOR_DEV_ACTOR_ID", "");
    expect(resolveIdentity(new Headers(forgedHeaders))).toBeNull();
  });

  it("denies forged production reads, connects, grants and revocations before any upstream call", async () => {
    vi.stubEnv("NODE_ENV", "production");
    developmentFixture();
    vi.stubEnv("MARKETPLACE_INSTALLATION_URL", "https://marketplace.fixture");
    const fetch = vi.fn<typeof globalThis.fetch>();
    vi.stubGlobal("fetch", fetch);
    const request = (method: string) => new Request("https://connector.fixture/api/connections", {
      method, headers: forgedHeaders,
      ...(method === "POST" ? { body: JSON.stringify({
        provider: "hubspot", displayName: "Forged", workspaceId: "foreign-workspace",
        transport: "managed", kind: "agent", ref: "foreign-agent", label: "Forged", reason: "Forged",
      }) } : {}),
    });
    const context = { params: Promise.resolve({ connectionId: "foreign-connection" }) };
    const responses = await Promise.all([
      GET(request("GET")), POST(request("POST")),
      authorize(request("POST"), context), revoke(request("POST"), context),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({ error: "unauthenticated" });
    }
    expect(fetch).not.toHaveBeenCalled();
  });
});
