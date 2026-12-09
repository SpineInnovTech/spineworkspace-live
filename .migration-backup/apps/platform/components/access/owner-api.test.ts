import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";

const { getGatewaySessionCredential, getViewer } = vi.hoisted(() => ({
  getGatewaySessionCredential: vi.fn(),
  getViewer: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));
vi.mock("@/lib/server/session", () => ({ getGatewaySessionCredential }));
vi.mock("@/lib/server/viewer", () => ({ getViewer }));

import { getAdministrationViewer, readConsent, readIdentity, readInvoices, readMembers, readMemberships, readUsage } from "./owner-api";

const viewer: Viewer = {
  userId: "principal-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  platformOwner: false,
  environment: "development",
  via: "session",
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test");
  getGatewaySessionCredential.mockResolvedValue("verified-session");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("allows customer admins and independently denies ordinary members from administration", async () => {
  getViewer.mockResolvedValueOnce(null).mockResolvedValueOnce({ ...viewer, profile: "member" }).mockResolvedValueOnce(viewer);
  await expect(getAdministrationViewer()).resolves.toBeNull();
  await expect(getAdministrationViewer()).rejects.toThrow("NEXT_NOT_FOUND");
  await expect(getAdministrationViewer()).resolves.toBe(viewer);
});

it("reads the signed-in member's organization memberships through Tenancy", async () => {
  const membership = { tenantId: viewer.tenantId, role: "member", status: "active" };
  const fetcher = vi.fn(async (_path: string, _init: RequestInit) => Response.json({
    principalId: viewer.userId, tenantId: viewer.tenantId, memberships: [membership],
  }));
  vi.stubGlobal("fetch", fetcher);
  expect(await readMemberships({ ...viewer, profile: "member" })).toMatchObject({
    kind: "ok", data: { memberships: [{ tenantId: viewer.tenantId, role: "member" }] },
  });
  const [url, init] = fetcher.mock.calls[0];
  expect(url).toBe("https://gateway.test/api/v1/tenants/v1/memberships?tenant_id=tenant-a");
  expect(new Headers(init.headers).get("x-tenant-id")).toBe(viewer.tenantId);
  expect(new Headers(init.headers).get("authorization")).toBe("Bearer verified-session");
  expect(init.cache).toBe("no-store");
});

it("rejects an identity or consent record returned for a different principal", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(Response.json({ user: { id: "principal-b" }, tenant_id: viewer.tenantId, tenant: { id: viewer.tenantId } }))
    .mockResolvedValueOnce(Response.json({ records: [{ id: "consent", clientId: "host", principalId: "principal-b", tenantId: viewer.tenantId, decision: "granted", scopes: [], effective: true }] }));
  vi.stubGlobal("fetch", fetcher);
  expect(await readIdentity(viewer)).toMatchObject({ kind: "error" });
  expect(await readConsent(viewer)).toMatchObject({ kind: "error" });
});

it("shows invitation expiry without returning invitation secrets or raw metadata", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({
    users: [{ id: "invite-a", tenant_id: viewer.tenantId, role: "member", email: "invitee@example.test", status: "invited", metadata: { invitation_token: "private", invitation_expires_at: "2026-11-10T00:00:00Z" } }],
  })));
  const state = await readMembers(viewer);
  expect(state).toMatchObject({ kind: "ok", data: [{ id: "invite-a", status: "invited", expiresAt: "2026-11-10T00:00:00Z" }] });
  expect(JSON.stringify(state)).not.toContain("private");
});

it("fails closed without a verified session and never calls the owner", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  getGatewaySessionCredential.mockResolvedValue(null);
  expect(await readMembers(viewer)).toMatchObject({ kind: "denied" });
  expect(fetcher).not.toHaveBeenCalled();
});

it("reads recorded usage and invoices through the authenticated Gateway billing paths", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(Response.json({ usage: [{ metric_key: "api_calls", total: 1200, count: 40 }] }))
    .mockResolvedValueOnce(Response.json({ invoices: [{ id: "inv-a", status: "paid", amount_due: 4900, currency: "inr", created_at: "2026-12-01T00:00:00Z" }] }));
  vi.stubGlobal("fetch", fetcher);
  expect(await readUsage(viewer)).toMatchObject({ kind: "ok", data: [{ metric: "api_calls", total: 1200, count: 40 }] });
  expect(await readInvoices(viewer)).toMatchObject({ kind: "ok", data: [{ id: "inv-a", status: "paid", amount: 4900, currency: "inr" }] });
  expect(fetcher.mock.calls[0][0]).toBe("https://gateway.test/api/v1/billing/usage/tenant-a");
  expect(fetcher.mock.calls[1][0]).toBe("https://gateway.test/api/v1/billing/invoices/tenant-a?limit=20");
});

it("rejects malformed usage or invoice payloads instead of showing partial billing state", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(Response.json({ usage: [{ metric_key: "", total: 1, count: 1 }] }))
    .mockResolvedValueOnce(Response.json({ invoices: [{ status: "paid" }] }));
  vi.stubGlobal("fetch", fetcher);
  expect(await readUsage(viewer)).toMatchObject({ kind: "error" });
  expect(await readInvoices(viewer)).toMatchObject({ kind: "error" });
});
