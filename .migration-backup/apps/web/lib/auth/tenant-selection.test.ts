import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { encodeOnboardingState } from "@/lib/onboarding/server-state";
import { encodeTenantSelection, selectedTenantHint, selectedTenantForVerifiedPrincipal, TENANT_SELECTION_COOKIE } from "./tenant-selection";

const bearer = "Bearer fixture.credential.signature";
const incoming = (cookie: string) => new Headers({ cookie: `${TENANT_SELECTION_COOKIE}=${cookie}` });

describe("credential-bound tenant selection preference", () => {
  beforeEach(() => { vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-signing-secret-not-a-live-key"); });
  afterEach(() => vi.unstubAllEnvs());

  it("returns a signed preference only for its exact session credential", async () => {
    const cookie = await encodeTenantSelection({ principalId: "person-a", tenantId: "tenant-b", bearer });
    expect(await selectedTenantHint(incoming(cookie), bearer)).toBe("tenant-b");
    expect(await selectedTenantHint(incoming(cookie), "Bearer other.credential.signature")).toBeNull();
  });

  it("permits renewal only after the same principal has been independently verified", async () => {
    const oldCookie = await encodeTenantSelection({ principalId: "person-a", tenantId: "tenant-b", bearer });
    expect(await selectedTenantForVerifiedPrincipal(incoming(oldCookie), "person-a")).toBe("tenant-b");
    expect(await selectedTenantForVerifiedPrincipal(incoming(oldCookie), "person-b")).toBeNull();
  });

  it("rejects tampering and does not accept an ordinary signed progress cookie", async () => {
    const cookie = await encodeTenantSelection({ principalId: "person-a", tenantId: "tenant-b", bearer });
    const [payload, signature] = cookie.split(".");
    const changed = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, "base64url").toString()), tenantId: "tenant-other" })).toString("base64url");
    expect(await selectedTenantHint(incoming(`${changed}.${signature}`), bearer)).toBeNull();
    const progress = await encodeOnboardingState({ principalId: "person-a", tenantId: "tenant-b", completed: true, steps: {}, profile: null });
    expect(await selectedTenantHint(incoming(progress), bearer)).toBeNull();
  });

  it.each(["", "broken", "%broken", "payload.signature.extra"])("rejects invalid preference %s", async (cookie) => {
    expect(await selectedTenantHint(incoming(cookie), bearer)).toBeNull();
  });

  it("ignores client tenant headers and fails closed without the existing signing secret", async () => {
    expect(await selectedTenantHint(new Headers({ "x-tenant-id": "forged" }), bearer)).toBeNull();
    const cookie = await encodeTenantSelection({ principalId: "person-a", tenantId: "tenant-b", bearer });
    vi.stubEnv("IW_ONBOARDING_SECRET", "");
    expect(await selectedTenantHint(incoming(cookie), bearer)).toBeNull();
    await expect(encodeTenantSelection({ principalId: "person-a", tenantId: "tenant-b", bearer })).rejects.toThrow();
  });
});
