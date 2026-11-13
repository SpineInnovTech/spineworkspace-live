import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolvePostAuthDestination, resolvePostAuthReturnTo, safeReturnTo } from "@/lib/auth/post-auth-destination";
import { resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";
import { onboardingEntryDomain } from "@/lib/onboarding/entry-context";
import {
  estateProjectionIdForLabel,
  resolveSolutionEntry,
  safeWorkspacePath,
} from "@spineworkspace/workbench-config";

const LENS_HOST_LABELS = [
  "account-success",
  "technical-account-success",
  "businessops",
  "finance",
  "sales",
  "revops",
  "marketing",
  "content",
  "service",
  "productengineering",
  "personal",
  "humanresources",
  "legal",
  "support",
  "founderops",
  "ops",
] as const;

const DEDICATED_WORK_ENTRY: Readonly<Record<string, string>> = {
  personal: "/workspace/personal/notes",
  "account-success": "/workspace/work/account-success/dashboard",
  "technical-account-success": "/workspace/work/technical-account-success/dashboard",
  founderops: "/workspace/work/founderops/company-overview",
};

function lensPostAuthNextPath(hostLabel: string): string {
  const dedicated = DEDICATED_WORK_ENTRY[hostLabel];
  if (dedicated) return dedicated;
  const entry = resolveSolutionEntry(hostLabel);
  if (!entry) return "/workspace/my-work";
  return `/workspace/work/${entry.operationalProjection}/${entry.defaultView}`;
}

function lensAuthUrl(target: "login" | "signup", hostLabel: string, requested?: string | null): string {
  const next = safeWorkspacePath(requested) ?? lensPostAuthNextPath(hostLabel);
  const origin = "https://app.spineworkspace.com";
  const destination = new URL(next, origin);
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")
    || destination.origin !== origin || !/^\/workspace(?:\/|$)/.test(destination.pathname)) {
    throw new Error("Auth return paths must stay within the workspace");
  }
  const params = new URLSearchParams({ next });
  if (LENS_HOST_LABELS.includes(hostLabel as (typeof LENS_HOST_LABELS)[number])) params.set("entry_domain", hostLabel);
  return `${origin}/${target}?${params.toString()}`;
}

const WORKSPACE_LENS_DOORS = LENS_HOST_LABELS.map((hostLabel) => ({
  hostLabel,
  projectionId: estateProjectionIdForLabel(hostLabel) ?? hostLabel,
}));
const lensSignInUrl = (hostLabel: string, requested?: string | null) => lensAuthUrl("login", hostLabel, requested);
const lensSignUpUrl = (hostLabel: string, requested?: string | null) => lensAuthUrl("signup", hostLabel, requested);

const GENERIC_RETURNS = ["/workspace", "/workspace/", "/workspace/my-work", "/workspace/my-work/"]
  .flatMap((path) => [path, `${path}?filter=assigned#today`]);

const gateway = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(),
  resolveGatewayFetcher: async () => gateway.fetch,
}));

describe("safeReturnTo", () => {
  it("rejects off-site paths", () => {
    expect(safeReturnTo("//evil.example")).toBe("/workspace");
    expect(safeReturnTo("https://evil.example")).toBe("/workspace");
  });

  it("allows in-app paths", () => {
    expect(safeReturnTo("/workspace/my-work")).toBe("/workspace/my-work");
  });
});

describe("verified identity to workspace entry", () => {
  beforeEach(() => {
    gateway.fetch.mockReset();
    vi.stubGlobal("fetch", gateway.fetch);
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("enters Console without inventing a completed business profile", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: "principal" }, tenant_id: "tenant", needs_work_profile: true, work_profile: null }));
    const next = "/auth/platform?target=marketplace";
    const entry = resolveMarketingAuthEntry(new URLSearchParams({ next }));
    const result = await resolvePostAuthDestination("Bearer verified", entry.next);
    expect(result).toMatchObject({ returnTo: next, tenantId: "tenant", needsWorkProfile: true, workProfile: null });
    expect(gateway.fetch).toHaveBeenCalledTimes(1);
  });

  it.each(WORKSPACE_LENS_DOORS)("retains $hostLabel through generic login/signup returns and new-user onboarding", async (solution) => {
    gateway.fetch.mockImplementation(async () => Response.json({
      user: { id: "verified-principal" }, tenant_id: "verified-tenant", needs_work_profile: true,
    }));
    for (const authUrl of [lensSignInUrl, lensSignUpUrl]) {
      for (const requested of GENERIC_RETURNS) {
        const link = new URL(authUrl(solution.hostLabel, requested));
        const entry = resolveMarketingAuthEntry(link.searchParams);
        // This is the only value the login/signup UI passes into session exchange.
        const destination = new URL(await resolvePostAuthReturnTo("Bearer verified-session", entry.next), "https://app.spineworkspace.com");
        expect(destination.pathname).toBe("/onboarding/welcome");
        const next = destination.searchParams.get("next");
        expect(onboardingEntryDomain({}, new Headers(), next)).toBe(solution.projectionId);
        const preserved = new URL(next!, "https://app.spineworkspace.com");
        const original = new URL(requested, "https://app.spineworkspace.com");
        expect(preserved.pathname).toBe(lensPostAuthNextPath(solution.hostLabel));
        expect(preserved.searchParams.has("projection")).toBe(false);
        expect(preserved.searchParams.has("entry_domain")).toBe(false);
        expect(preserved.searchParams.get("filter")).toBe(original.searchParams.get("filter"));
        expect(preserved.hash).toBe(original.hash);
      }
    }
  });

  it.each(WORKSPACE_LENS_DOORS)("retains $hostLabel for returning users with a different saved profile", async (solution) => {
    gateway.fetch.mockImplementation(async () => Response.json({
      user: { id: "verified-principal" }, tenant_id: "verified-tenant", needs_work_profile: false,
      work_profile: { role: "founder", projectionId: "founderops" },
    }));
    for (const authUrl of [lensSignInUrl, lensSignUpUrl]) {
      for (const requested of GENERIC_RETURNS) {
        const entry = resolveMarketingAuthEntry(new URL(authUrl(solution.hostLabel, requested)).searchParams);
        const result = await resolvePostAuthDestination("Bearer verified-session", entry.next);
        const destination = new URL(result.returnTo, "https://app.spineworkspace.com");
        expect(result.needsWorkProfile).toBe(false);
        expect(result.workProfile).toEqual({ role: "founder", projectionId: "founderops" });
        expect(destination.pathname).toBe(lensPostAuthNextPath(solution.hostLabel));
        expect(destination.searchParams.has("projection")).toBe(false);
        expect(destination.searchParams.has("entry_domain")).toBe(false);
        const original = new URL(requested, "https://app.spineworkspace.com");
        expect(destination.searchParams.get("filter")).toBe(original.searchParams.get("filter"));
        expect(destination.hash).toBe(original.hash);
      }
    }
    expect(gateway.fetch.mock.calls.every(([url]) => new URL(url).pathname === "/api/v1/auth/me")).toBe(true);
  });

  it("provisions a new identity and reads its membership back before returning the requested view", async () => {
    const principalId = randomUUID();
    const tenantId = randomUUID();
    let provisioned = false;
    gateway.fetch.mockImplementation(async (url: string, init?: RequestInit) => {
      if (new URL(url).pathname === "/api/v1/onboarding/workspace") {
        expect(init?.method).toBe("POST");
        expect(init?.body).toBe("{}");
        expect(new Headers(init?.headers).get("authorization")).toBe("Bearer verified-session");
        provisioned = true;
        return Response.json({ tenant_id: tenantId }, { status: 201 });
      }
      return Response.json({ user: { id: principalId }, tenant_id: provisioned ? tenantId : null,
        needs_work_profile: provisioned, work_profile: null });
    });
    const next = "/workspace/work/account-success/dashboard";
    expect(await resolvePostAuthReturnTo("Bearer verified-session", next)).toBe(`/onboarding/welcome?next=${encodeURIComponent(next)}`);
    expect(provisioned).toBe(true);
    expect(gateway.fetch.mock.calls.filter(([url]) => new URL(url).pathname === "/api/v1/auth/me")).toHaveLength(2);
  });

  it("resumes an existing membership without creating another tenant", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: randomUUID() }, tenant_id: randomUUID(), needs_work_profile: false,
      work_profile: { role: "founder", projectionId: "founderops" } }));
    const next = "/workspace/work/founderops/company-overview";
    expect(await resolvePostAuthReturnTo("Bearer verified-session", next)).toBe(next);
    expect(gateway.fetch.mock.calls.every(([url]) => new URL(url).pathname === "/api/v1/auth/me")).toBe(true);
  });

  it("refuses to provision during renewal if the verified user no longer has membership", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: "verified-person" }, tenant_id: null }));
    await expect(resolvePostAuthDestination("Bearer verified-session", "/workspace/my-work", "prior-tenant", { allowProvisioning: false }))
      .rejects.toMatchObject({ status: 403, code: "workspace_membership_required" });
    expect(gateway.fetch).toHaveBeenCalledOnce();
    expect(new URL(gateway.fetch.mock.calls[0][0]).pathname).toBe("/api/v1/auth/me");
    expect(gateway.fetch.mock.calls[0][1].headers["x-tenant-id"]).toBe("prior-tenant");
  });

  it("does not report workspace entry when provisioning fails", async () => {
    gateway.fetch.mockResolvedValueOnce(Response.json({ user: { id: randomUUID() }, tenant_id: null }));
    gateway.fetch.mockResolvedValueOnce(Response.json({ error: "store_unavailable" }, { status: 503 }));
    await expect(resolvePostAuthReturnTo("Bearer verified-session", "/workspace/my-work"))
      .rejects.toMatchObject({ status: 503, code: "workspace_not_started" });
  });

  it("requires an existing member to choose their role when no durable work profile exists", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: randomUUID() }, tenant_id: randomUUID(), needs_work_profile: true }));
    expect(await resolvePostAuthReturnTo("Bearer verified-session", "/workspace/my-work"))
      .toBe("/onboarding/welcome?next=%2Fworkspace%2Fmy-work");
  });

  it("requires tenant selection instead of provisioning for multiple memberships", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: randomUUID() }, tenant_id: null, needsTenantSelection: true }));
    await expect(resolvePostAuthReturnTo("Bearer verified-session", "/workspace/my-work"))
      .rejects.toMatchObject({ status: 409, code: "tenant_selection_required" });
    expect(gateway.fetch.mock.calls).toHaveLength(1);
  });

  it("stops on a denied identity instead of attempting provisioning", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ error: "denied" }, { status: 403 }));
    await expect(resolvePostAuthReturnTo("Bearer verified-session", "/workspace/my-work"))
      .rejects.toMatchObject({ status: 403, code: "workspace_identity_rejected" });
    expect(gateway.fetch.mock.calls).toHaveLength(1);
  });

  it("rejects a provisioning response that cannot be confirmed by current membership", async () => {
    const principalId = randomUUID();
    gateway.fetch.mockResolvedValueOnce(Response.json({ user: { id: principalId }, tenant_id: null }));
    gateway.fetch.mockResolvedValueOnce(Response.json({ tenant_id: randomUUID() }, { status: 201 }));
    gateway.fetch.mockResolvedValueOnce(Response.json({ user: { id: principalId }, tenant_id: null }));
    await expect(resolvePostAuthReturnTo("Bearer verified-session", "/workspace/my-work"))
      .rejects.toMatchObject({ status: 409, code: "workspace_membership_unresolved" });
  });

  it("returns full PostAuthDestinationResult structure for returning users with work profile", async () => {
    const principalId = randomUUID();
    const tenantId = "tenant-dest-test";
    const profile = { role: "founder", projectionId: "founderops" };
    gateway.fetch.mockResolvedValue(Response.json({
      user: { id: principalId },
      tenant_id: tenantId,
      needs_work_profile: false,
      work_profile: profile,
    }));
    const result = await resolvePostAuthDestination("Bearer verified-session", "/workspace/work/founderops/dashboard");
    expect(result).toEqual({
      returnTo: "/workspace/work/founderops/dashboard",
      needsWorkProfile: false,
      tenantId,
      workProfile: profile,
    });
  });
});
