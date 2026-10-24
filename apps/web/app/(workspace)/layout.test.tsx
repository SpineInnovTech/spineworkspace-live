// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const boundary = vi.hoisted(() => ({ read: vi.fn(), incoming: new Headers({ "x-iw-request-path": "/work/domains/sales/dashboard", cookie: "DS=fixture" }) }));
vi.mock("next/headers", () => ({ headers: async () => boundary.incoming }));
vi.mock("next/navigation", () => ({ redirect: (href: string) => { throw new Error(`REDIRECT:${href}`); } }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: boundary.read }));
vi.mock("@/components/providers/department-provider", () => ({ DepartmentProvider: ({ children, departmentSlug }: { children: React.ReactNode; departmentSlug: string }) => <div data-testid="department" data-department={departmentSlug}>{children}</div> }));
vi.mock("@/components/shell/ia-app-shell", () => ({ IAAppShell: ({ children }: { children: React.ReactNode }) => children }));
import WorkspaceLayout from "./layout";
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const content = <p>Protected work</p>;
const actor = { userId: "verified", tenantId: "dynamic", needsTenantSelection: false, needsWorkProfile: false, accessibleDomains: ["sales", "personal"], workProfile: { role: "sales-rep", projectionId: "sales" } };
describe("workspace membership and role gate", () => {
  it("requires a saved role before opening the workbench even with a credential", async () => {
    boundary.read.mockResolvedValue({ status: 200, user: { ...actor, workProfile: null, needsWorkProfile: true } });
    await expect(WorkspaceLayout({ children: content })).rejects.toThrow("REDIRECT:/onboarding/welcome?next=%2Fwork%2Fdomains%2Fsales%2Fdashboard");
  });
  it("sets the shell to the verified saved role and cannot widen it using a host hint", async () => {
    boundary.incoming.set("x-iw-projection-hint", "founderops");
    boundary.read.mockResolvedValue({ status: 200, user: actor });
    render(await WorkspaceLayout({ children: content }));
    expect(screen.getByText("Protected work")).toBeTruthy();
    expect(screen.getByTestId("department").getAttribute("data-department")).toBe("sales");
    boundary.incoming.delete("x-iw-projection-hint");
  });
  it("uses a permitted domain carried through generic-host sign-in", async () => {
    boundary.incoming.set("x-iw-request-path", "/work?entry_domain=finance");
    boundary.read.mockResolvedValue({ status: 200, user: { ...actor, accessibleDomains: ["sales", "finance"] } });
    render(await WorkspaceLayout({ children: content }));
    expect(screen.getByTestId("department").getAttribute("data-department")).toBe("finance");
    boundary.incoming.set("x-iw-request-path", "/work/domains/sales/dashboard");
  });
  it("redirects anonymous entry to sign-in", async () => {
    boundary.read.mockResolvedValue({ status: 401, user: null });
    await expect(WorkspaceLayout({ children: content })).rejects.toThrow("REDIRECT:/login?next=%2Fwork%2Fdomains%2Fsales%2Fdashboard");
  });
  it.each([403, 503])("blocks protected content when identity returns %s", async (status) => {
    boundary.read.mockResolvedValue({ status, user: null });
    render(await WorkspaceLayout({ children: content }));
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.queryByText("Protected work")).toBeNull();
  });
  it("requires a tenant selection and never supplies a fallback", async () => {
    boundary.read.mockResolvedValue({ status: 200, user: { ...actor, tenantId: null, needsTenantSelection: true } });
    render(await WorkspaceLayout({ children: content }));
    expect(screen.getByText("Workspace membership required")).toBeTruthy();
    expect(screen.queryByText("Protected work")).toBeNull();
  });
});
