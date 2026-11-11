// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { WorkspaceIdentity } from "@/lib/server/workspace-identity";
const { identityRead } = vi.hoisted(() => ({ identityRead: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ cookie: "iw_session=fixture-session", "x-role": "owner" }) }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identityRead }));
vi.mock("next/navigation", () => ({ redirect: (href: string) => { throw new Error(`NEXT_REDIRECT:${href}`); } }));
import AdminPage from "./page";
const user: WorkspaceIdentity = { userId: "actor", name: "Verified actor", email: null, tenantId: "tenant", tenantName: "Verified organization",
  membershipRole: "owner", roles: ["owner"], accessibleDomains: [], workProfile: null,
  needsWorkspace: false, needsTenantSelection: false, needsWorkProfile: true, availableWorkRoles: [] };
beforeEach(() => { identityRead.mockReset(); vi.stubEnv("PLATFORM_CONSOLE_URL", "https://console.fixture.test"); });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });
describe("verified customer administration handoff", () => {
  it.each(["owner", "admin"])("sends an active %s to customer Platform administration without invented data or operator access", async membershipRole => {
    identityRead.mockResolvedValue({ status: 200, user: { ...user, membershipRole } });
    await expect(AdminPage()).rejects.toThrow("NEXT_REDIRECT:https://console.fixture.test/admin");
    expect(identityRead).toHaveBeenCalledOnce();
  });
  it("preserves a bounded admin return through sign-in", async () => {
    identityRead.mockResolvedValue({ status: 401, user: null });
    const next = `/auth/platform?${new URLSearchParams({ target: "resume", path: "/admin" })}`;
    await expect(AdminPage()).rejects.toThrow(`NEXT_REDIRECT:/login?${new URLSearchParams({ next })}`);
  });
  it.each([{ membershipRole: "member", roles: ["owner"] }, { needsWorkspace: true }, { needsTenantSelection: true }])("does not accept claimed leadership or incomplete membership", async patch => {
    identityRead.mockResolvedValue({ status: 200, user: { ...user, ...patch } }); render(await AdminPage());
    expect(screen.getByRole("alert").textContent).toContain("Access denied"); expect(screen.queryByText("$12,420")).toBeNull();
  });
  it("shows unavailable when identity cannot be verified and does not forward a stale user", async () => {
    identityRead.mockResolvedValue({ status: 503, user }); render(await AdminPage());
    expect(screen.getByRole("alert").textContent).toContain("Administration unavailable");
    expect(screen.getByRole("link", { name: "Retry" }).getAttribute("href")).toBe("/admin");
  });
  it.each(["", "javascript:alert(1)", "https://user:secret@console.fixture.test", "http://external.fixture"])("fails visibly for an absent or invalid Console origin", async origin => {
    vi.stubEnv("PLATFORM_CONSOLE_URL", origin); identityRead.mockResolvedValue({ status: 200, user }); render(await AdminPage());
    expect(screen.getByRole("alert").textContent).toContain("Administration unavailable");
  });
});
