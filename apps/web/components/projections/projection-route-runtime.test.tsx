// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectionRouteRuntime } from "./projection-route-runtime";

vi.mock("@/components/l1/domain-view-runtime-registry", () => ({ getRuntimeDomainView: () => undefined }));
vi.mock("@/components/projections/work-region-slots", () => ({ WorkRegionSlots: () => null }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => "/workspace/my-work",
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
    expect(screen.getByRole("link", { name: "Go to Home" }).getAttribute("href")).toBe("/workspace/home");
    expect(screen.queryByRole("button", { name: "Retry loading" })).toBeNull();
  });

  it("lets the user retry a projection service failure", () => {
    render(<ProjectionRouteRuntime result={{ status: "error", message: "Backend unavailable" }} />);
    expect(screen.getByRole("status", { name: "Workspace view unavailable" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry loading" })).toBeTruthy();
  });
});
