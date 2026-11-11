import { afterEach, beforeEach, expect, it, vi } from "vitest";
const deps = vi.hoisted(() => ({ verify: vi.fn(), fetch: vi.fn(), destination: vi.fn() }));
vi.mock("@spineworkspace/types", async (original) => ({
  ...(await original<typeof import("@spineworkspace/types")>()),
  verifyNeonAuthJwt: deps.verify,
}));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.fixture.test",
  resolveGatewayFetcher: async () => deps.fetch,
}));
vi.mock("@/lib/auth/post-auth-destination", () => ({
  resolvePostAuthDestination: deps.destination,
}));
import { GET, POST } from "./route";
import {
  createPendingInvitation,
  pendingInvitation,
  PENDING_INVITATION_COOKIE,
} from "@/lib/auth/pending-invitation";
import { selectedTenantHint, TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
let cookie: string, challenge: string;
const reviewHash = "a".repeat(64),
  principalId = "invited-user",
  returnTo = "/auth/platform?target=resume&path=%2Fintelligence%2Ftwin%3FworkId%3Dwork-1";
beforeEach(async () => {
  vi.stubEnv("IW_ONBOARDING_SECRET", "fixture-invitation-signing-key");
  vi.stubEnv("NEON_AUTH_URL", "https://identity.fixture.test/auth");
  deps.verify
    .mockReset()
    .mockResolvedValue({
      sub: principalId,
      email: "invited@example.test",
      emailVerified: true,
      exp: Math.floor(Date.now() / 1000) + 600,
    });
  deps.fetch.mockReset();
  deps.destination
    .mockReset()
    .mockResolvedValue({
      tenantId: "tenant-invited",
      returnTo,
      needsWorkProfile: false,
      workProfile: null,
    });
  cookie = `${PENDING_INVITATION_COOKIE}=${await createPendingInvitation("private-invitation-token", returnTo)}`;
  challenge = (await pendingInvitation(new Headers({ cookie })))!.challenge;
});
afterEach(() => vi.unstubAllEnvs());
const request = (body?: unknown) =>
  new Request("https://app.fixture.test/api/auth/invitation", {
    method: body ? "POST" : "GET",
    headers: {
      cookie,
      origin: "https://app.fixture.test",
      authorization: "Bearer fixture.jwt",
      "content-type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
const accepted = () =>
  Response.json({
    ok: true,
    membership: {
      id: "mem-1",
      tenantId: "tenant-invited",
      principalId,
      email: "invited@example.test",
      role: "member",
      status: "active",
    },
    auditId: "audit-1",
  });
const acceptance = () => ({ challenge, principalId, reviewHash, confirm: true });
it("reviews without creating membership and never returns token", async () => {
  deps.fetch.mockResolvedValue(
    Response.json({
      ok: true,
      principalId,
      invitation: {
        id: "mem-1",
        tenantId: "tenant-invited",
        tenantName: "Invited org",
        email: "invited@example.test",
        role: "member",
        accepted: false,
        reviewHash,
      },
    })
  );
  const response = await GET(request());
  expect(response.status).toBe(200);
  const result = await response.json();
  expect(result.challenge).toBe(challenge);
  expect(JSON.stringify(result)).not.toContain("private-invitation-token");
  expect(deps.destination).not.toHaveBeenCalled();
  expect(deps.fetch.mock.calls[0][0].endsWith("/preview")).toBe(true);
});
it.each(["principal", "challenge", "reviewHash"])(
  "rejects missing or changed %s before owner mutation",
  async (key) => {
    const body = acceptance();
    if (key === "principal") body.principalId = "other-user";
    else if (key === "challenge") body.challenge = "other-browser";
    else body.reviewHash = "";
    expect((await POST(request(body))).status).toBe(409);
    expect(deps.fetch).not.toHaveBeenCalled();
  }
);
it("requires verified email even with a valid pending cookie", async () => {
  deps.verify.mockResolvedValue({ sub: principalId, email: "invited@example.test" });
  expect((await POST(request(acceptance()))).status).toBe(403);
  expect(deps.fetch).not.toHaveBeenCalled();
});
it("accepts exact review then independently confirms invited tenant and preserves Work", async () => {
  deps.fetch.mockImplementation(async () => accepted());
  const response = await POST(request(acceptance()));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ returnTo, tenantId: "tenant-invited" });
  expect(deps.destination).toHaveBeenCalledWith("Bearer fixture.jwt", returnTo, "tenant-invited", {
    allowProvisioning: false,
  });
  expect(JSON.parse(deps.fetch.mock.calls[0][1].body)).toEqual({
    token: "private-invitation-token",
    reviewHash,
  });
  const selection = response.cookies.get(TENANT_SELECTION_COOKIE)!;
  expect(
    await selectedTenantHint(
      new Headers({ cookie: `${selection.name}=${selection.value}` }),
      "Bearer fixture.jwt"
    )
  ).toBe("tenant-invited");
  expect(response.cookies.get(PENDING_INVITATION_COOKIE)).toBeUndefined();
  expect((await POST(request(acceptance()))).status).toBe(200);
});
it("cannot select a foreign or unconfirmed current membership", async () => {
  deps.fetch.mockResolvedValue(accepted());
  deps.destination.mockResolvedValue({ tenantId: "foreign", returnTo });
  const response = await POST(request(acceptance()));
  expect(response.status).toBe(503);
  expect(response.headers.get("set-cookie")).toBeNull();
});
it("does not turn expired invitation or stale review into success", async () => {
  deps.fetch.mockResolvedValue(Response.json({ error: "invitation_changed" }, { status: 409 }));
  expect((await POST(request(acceptance()))).status).toBe(409);
  expect(deps.destination).not.toHaveBeenCalled();
});
it("rejects cross-origin acceptance", async () => {
  const req = request(acceptance());
  req.headers.set("origin", "https://evil.test");
  expect((await POST(req)).status).toBe(403);
  expect(deps.fetch).not.toHaveBeenCalled();
});
