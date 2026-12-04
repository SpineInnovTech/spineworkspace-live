import { beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const actor = {
  userId: "user-1",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};

const { resolveActor, getGatewaySessionCredential, gatewayBase, changeAuthorityRequired } =
  vi.hoisted(() => ({
    resolveActor: vi.fn(),
    getGatewaySessionCredential: vi.fn(),
    gatewayBase: vi.fn(),
    changeAuthorityRequired: vi.fn(),
  }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));

import { POST } from "./route";

function connectRequest(connectorId = "slack", headers: Record<string, string> = {}) {
  return new Request("https://platform.test/api/v1/integration-manager/nango-session", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://platform.test",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    body: JSON.stringify({ connectorId }),
  });
}

describe("Nango Connect session boundary", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resolveActor.mockReset();
    getGatewaySessionCredential.mockReset();
    gatewayBase.mockReset();
    changeAuthorityRequired.mockReset();
    gatewayBase.mockReturnValue("https://gateway.test");
    getGatewaySessionCredential.mockResolvedValue("gateway-verified-session");
    changeAuthorityRequired.mockResolvedValue(false);
  });

  it("refuses an unverified browser tenant before calling Gateway", async () => {
    resolveActor.mockResolvedValue(null);
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);

    const response = await POST(connectRequest("slack", { "x-tenant-id": "victim" }));
    expect(response.status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("rejects a cross-origin request before resolving the caller", async () => {
    const response = await POST(
      connectRequest("slack", {
        origin: "https://untrusted.test",
        "sec-fetch-site": "cross-site",
      })
    );
    expect(response.status).toBe(403);
    expect(resolveActor).not.toHaveBeenCalled();
  });

  it("rejects a session without a verified workspace", async () => {
    resolveActor.mockResolvedValue({
      userId: "user-1",
      tenantId: "tenant-a",
      profile: "admin",
      via: "session",
    });
    expect((await POST(connectRequest())).status).toBe(403);
    expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  });

  it("forwards only a verified session credential and a validated provider", async () => {
    resolveActor.mockResolvedValue({
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "admin",
      via: "session",
    });
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({
        token: "short-lived-token",
        expiresAt: "2099-11-09T09:00:00Z",
      })
    );
    vi.stubGlobal("fetch", fetcher);

    const response = await POST(
      connectRequest("slack", {
        "x-tenant-id": "other-tenant",
        authorization: "Bearer attacker-token",
        cookie: "iw_session=gateway-verified-session",
      })
    );
    expect(response.status).toBe(200);
    expect(getGatewaySessionCredential).toHaveBeenCalledWith(resolveActor.mock.calls[0][0]);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toMatchObject({
      token: "short-lived-token",
      expiresAt: "2099-11-09T09:00:00Z",
    });
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(
      "https://gateway.test/api/v1/managed-connection-intents/providers/slack/authorize"
    );
    expect(init.body).toBe("{}");
    const forwarded = new Headers(init.headers);
    expect(forwarded.get("authorization")).toBe("Bearer gateway-verified-session");
    expect(forwarded.get("x-tenant-id")).toBe("tenant-a");
    expect(forwarded.get("x-expected-workspace-id")).toBe("workspace-a");
    expect(forwarded.get("cookie")).toBeNull();
    vi.unstubAllGlobals();
  });

  it.each(["hubspot", "HubSpot", "hubspot-marketing"])(
    "rejects %s on the workspace-wide session route",
    async (provider) => {
      resolveActor.mockResolvedValue({
        userId: "user-1",
        tenantId: "tenant-a",
        workspaceId: "workspace-a",
        profile: "admin",
        via: "session",
      });
      const fetcher = vi.fn();
      vi.stubGlobal("fetch", fetcher);
      try {
        expect((await POST(connectRequest(provider))).status).toBe(409);
        expect(fetcher).not.toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    }
  );

  it("does not offer a Connect session to an API key or for a malformed provider", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    resolveActor.mockResolvedValue({
      userId: "key:1",
      tenantId: "tenant-a",
      profile: "integrator",
      via: "api-key",
    });
    expect((await POST(connectRequest())).status).toBe(403);
    resolveActor.mockResolvedValue({
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "admin",
      via: "session",
    });
    expect((await POST(connectRequest("../../internal"))).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it.each(["userId", "tenantId", "workspaceId"])(
    "does not open a provider for a stale tab after %s changes",
    async (field) => {
      resolveActor.mockResolvedValue({ ...actor, [field]: "new-selection" });
      const fetcher = vi.fn();
      vi.stubGlobal("fetch", fetcher);
      try {
        expect((await POST(connectRequest())).status).toBe(409);
        expect(getGatewaySessionCredential).not.toHaveBeenCalled();
        expect(fetcher).not.toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
      }
    }
  );

  it("rejects a missing displayed scope before contacting Gateway", async () => {
    resolveActor.mockResolvedValue(actor);
    const input = connectRequest();
    input.headers.delete(BOARD_SCOPE_HEADER);
    expect((await POST(input)).status).toBe(409);
    expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  });

  it("preserves a Gateway workspace-change conflict as a refreshable conflict", async () => {
    resolveActor.mockResolvedValue(actor);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ error: "integration_workspace_changed" }, { status: 409 }))
    );
    try {
      const response = await POST(connectRequest());
      expect(response.status).toBe(409);
      expect(await response.json()).toEqual({
        error: "Your workspace or connection settings changed. Refresh before continuing.",
        code: "connection_settings_changed",
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

it("explains a durable concurrent authorization window without exposing a broker token", async () => {
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json(
        {
          error: "connection_authorization_in_progress",
          retryAt: "2099-01-01T00:00:00Z",
          token: "must-not-return",
        },
        { status: 409 }
      )
    )
  );
  try {
    const response = await POST(connectRequest());
    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.error).toContain("authorization window is already open");
    expect(body.error).toContain("2099");
    expect(body.retryAt).toBe("2099-01-01T00:00:00Z");
    expect(JSON.stringify(body)).not.toContain("must-not-return");
  } finally {
    vi.unstubAllGlobals();
  }
});
