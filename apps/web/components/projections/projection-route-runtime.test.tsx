// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectionRouteRuntime } from "./projection-route-runtime";

vi.mock("@/components/l1/domain-view-runtime-registry", () => ({ getRuntimeDomainView: () => undefined }));
vi.mock("@/components/projections/work-region-slots", () => ({ WorkRegionSlots: ({ workbenchContent }: { workbenchContent?: React.ReactNode }) => workbenchContent ?? null }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/work",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  redirect: (url: string) => { throw new Error(`NEXT_REDIRECT:${url}`); },
}));
afterEach(cleanup);

describe("projection recovery", () => {
  it("does not offer retry or reveal data when access is denied", () => {
    render(<ProjectionRouteRuntime result={{ status: "forbidden", message: "Not permitted" }} />);
    expect(screen.getByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to Home" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Retry loading" })).toBeNull();
  });

  it("offers an authorized navigation path when a view is absent", () => {
    render(<ProjectionRouteRuntime result={{ status: "not_found", message: "Missing" }} />);
    expect(screen.getByRole("status", { name: "View not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Go to Home" }).getAttribute("href")).toBe("/home");
    expect(screen.queryByRole("button", { name: "Retry loading" })).toBeNull();
  });

  it("lets the user retry a projection service failure", () => {
    render(<ProjectionRouteRuntime result={{ status: "error", message: "Backend unavailable" }} />);
    expect(screen.getByRole("status", { name: "Workspace view unavailable" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry loading" })).toBeTruthy();
  });

  it("renders the elevated mode bar, find jump bar, and role-aware header when ready", () => {
    const readyResult = {
      status: "ready" as const,
      authorityKey: "verified",
      profile: {
        projectionId: "account-success",
        dimensions: {
          tenantId: "tenant-1",
          workspaceId: "ws-1",
          role: "csm",
          department: "account-success",
        },
        domain: "account-success",
      } as any,
      view: {
        id: "account-360",
        label: "Account 360",
        path: "account-360",
      } as any,
      payload: {
        workbench: {
          tenant_id: "tenant-1",
          workspace_id: "ws-1",
          projection_id: "account-success",
          twinContext: { recent_proposals: [] },
        },
      } as any,
    };

    const { rerender } = render(<ProjectionRouteRuntime result={readyResult} />);
    expect(screen.getByRole("tablist", { name: "Workbench modes" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Find a work view" })).toBeTruthy();
    expect(screen.getByText("ACCOUNT SUCCESS · ROLE-AWARE VIEW")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Account 360" })).toBeTruthy();
    expect(screen.getByText("Same scoped context")).toBeTruthy();

    rerender(<ProjectionRouteRuntime result={readyResult} readyContent={<h1>My Work</h1>} />);
    expect(screen.getByRole("heading", { level: 1, name: "My Work" })).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 1, name: "Account 360" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Find a work view" })).toBeNull();
    expect(screen.queryByText("Same scoped context")).toBeNull();
    expect(screen.queryByLabelText("Twin prepared")).toBeNull();
    expect(screen.getByRole("tablist", { name: "Workbench modes" })).toBeTruthy();
  });
});
