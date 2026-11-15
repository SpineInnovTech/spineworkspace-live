// @vitest-environment jsdom
import { randomUUID } from "node:crypto";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WorkspaceIdentity } from "@/lib/server/workspace-identity";

const { identityRead, incoming } = vi.hoisted(() => ({
  identityRead: vi.fn(),
  incoming: new Headers({ cookie: "iw_session=fixture-session", "x-role": "admin" }),
}));
vi.mock("next/headers", () => ({ headers: async () => incoming }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identityRead }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  redirect: (href: string) => { throw new Error(`NEXT_REDIRECT:${href}`); },
}));

import AdminLayout from "./layout";

function actor(overrides: Partial<WorkspaceIdentity> = {}): WorkspaceIdentity {
  return {
    userId: randomUUID(), email: null, name: null, tenantId: randomUUID(), tenantName: null,
    membershipRole: "member", roles: ["member"], accessibleDomains: [], workProfile: null,
    needsWorkspace: false, needsTenantSelection: false, needsWorkProfile: true,
    availableWorkRoles: [],
    ...overrides,
  };
}
const protectedContent = <div>Protected administration</div>;

beforeEach(() => identityRead.mockReset());
afterEach(cleanup);

describe("verified administration membership gate", () => {
  it.each(["owner", "admin"])("admits verified active %s membership regardless of the selected Work role", async (membershipRole) => {
    identityRead.mockResolvedValue({ status: 200, user: actor({ membershipRole, workProfile: { role: "sales-rep", projectionId: "sales" } }) });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByText("Protected administration")).toBeTruthy();
    expect(identityRead).toHaveBeenCalledWith(incoming);
  });

  it("redirects anonymous sessions to login with a local admin return path", async () => {
    identityRead.mockResolvedValue({ status: 401, user: null });
    await expect(AdminLayout({ children: protectedContent })).rejects.toThrow("NEXT_REDIRECT:/login?next=%2Fadmin");
  });

  it("keeps unavailable identity distinct from signed out and hides protected children", async () => {
    identityRead.mockResolvedValue({ status: 503, user: null });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByRole("alert").textContent).toContain("Administration unavailable");
    expect(screen.getByRole("link", { name: "Retry" }).getAttribute("href")).toBe("/admin");
    expect(screen.queryByText("Protected administration")).toBeNull();
  });

  it("denies a member even when their selected Work profile and browser role hint claim leadership", async () => {
    identityRead.mockResolvedValue({ status: 200, user: actor({ roles: ["admin"], workProfile: { role: "founder", projectionId: "founderops" } }) });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByRole("alert").textContent).toContain("Access denied");
    expect(screen.queryByText("Protected administration")).toBeNull();
  });

  it.each([
    { tenantId: null, needsWorkspace: true },
    { needsWorkspace: true },
    { needsTenantSelection: true },
    { membershipRole: null },
  ])("requires an active membership rather than a privileged role label alone (%j)", async (overrides) => {
    identityRead.mockResolvedValue({ status: 200, user: actor({ membershipRole: "owner", ...overrides }) });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByRole("alert").textContent).toContain("Access denied");
    expect(screen.queryByText("Protected administration")).toBeNull();
  });

  it("preserves a Gateway authorization denial", async () => {
    identityRead.mockResolvedValue({ status: 403, user: null });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByRole("alert").textContent).toContain("Access denied");
    expect(screen.queryByText("Protected administration")).toBeNull();
  });

  it("requires a successful verification status even if an actor payload is present", async () => {
    identityRead.mockResolvedValue({ status: 503, user: actor({ membershipRole: "owner" }) });
    render(await AdminLayout({ children: protectedContent }));
    expect(screen.getByRole("alert").textContent).toContain("Administration unavailable");
    expect(screen.queryByText("Protected administration")).toBeNull();
  });
});
