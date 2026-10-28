import { afterEach, describe, expect, it, vi } from "vitest";
import { encodeOnboardingState } from "@/lib/onboarding/server-state";
import { resolveCapabilityActor } from "./actor";

afterEach(() => vi.unstubAllGlobals());

describe("Capability actor authority", () => {
  it("derives the canonical Owner governance grant from the authenticated Gateway role", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({
      actor_id: "verified-owner", actor_type: "human", tenant_id: "verified-tenant",
      workspace_id: "verified-workspace", roles: ["Owner"],
    })));
    const actor = await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: { authorization: "Bearer verified-owner-session" },
    }));
    expect(actor?.permissions).toEqual(expect.arrayContaining([
      "platform:governance:read", "capability.execute", "proposal:approve", "twin:assign", "domain:*",
    ]));
  });

  it("does not grant authority from a signed browser-authored onboarding profile", async () => {
    const cookie = await encodeOnboardingState({ tenantId: "other-tenant", steps: {},
      profile: { email: "attacker@example.com", role: "Admin" }, completed: true });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: { cookie: `iw_onboarding=${cookie}` },
    }))).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the Gateway identity and role even when onboarding claims another tenant and Admin", async () => {
    const cookie = await encodeOnboardingState({ tenantId: "other-tenant", steps: {},
      profile: { email: "attacker@example.com", role: "Admin" }, completed: true });
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify({
      actor_id: "verified-user", actor_type: "human", tenant_id: "verified-tenant",
      workspace_id: "verified-workspace", roles: ["member"],
    })));
    vi.stubGlobal("fetch", fetchMock);
    const actor = await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: { cookie: `iw_session=verified-session; iw_onboarding=${cookie}` },
    }));
    expect(actor).toEqual({ actorId: "verified-user", actorType: "human", tenantId: "verified-tenant",
      workspaceId: "verified-workspace", roles: ["Member"], permissions: ["work:read", "work:write", "twin:ask"] });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ headers: { authorization: "Bearer verified-session" }, cache: "no-store" });
  });

  it("fails closed when the Gateway refuses the session", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 403 })));
    expect(await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: { authorization: "Bearer invalid-session" },
    }))).toBeNull();
  });

  it("does not attach a tenant-less session to Customer Zero", async () => {
    const payload = Buffer.from(JSON.stringify({
      sub: "external-user",
      exp: Math.floor(Date.now() / 1000) + 600,
    })).toString("base64url");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));
    expect(await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: {
        authorization: `Bearer header.${payload}.sig`,
        "x-tenant-id": "iw-customer-zero",
      },
    }))).toBeNull();
  });

  it("never substitutes Customer Zero when the Gateway omits a tenant", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      actor_id: "verified-user", actor_type: "human", workspace_id: "workspace", roles: ["Admin"],
    }))));
    expect(await resolveCapabilityActor(new Request("https://app.spineworkspace.com", {
      headers: { authorization: "Bearer verified-session" },
    }))).toBeNull();
  });
});
