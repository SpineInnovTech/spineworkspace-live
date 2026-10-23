// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const boundary = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ cookie: "iw_session=fixture" }) }));
vi.mock("@/lib/projection-route-loader", () => ({ loadMyWorkProjection: boundary.load }));
vi.mock("@/components/projections/projection-route-runtime", () => ({
  ProjectionRouteRuntime: ({ result, readyContent }: { result: { status: string }; readyContent: React.ReactNode }) =>
    <div>{result.status}{readyContent}</div>,
}));
vi.mock("@/components/projections/my-work-canvas", () => ({ MyWorkCanvas: () => <p>Authorized team canvas</p> }));
import TeamWorkPage from "./page";
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("My Team projection entry", () => {
  it("requests the team scope and renders the authorized canvas", async () => {
    boundary.load.mockResolvedValue({ status: "ready", view: { path: "dashboard" } });
    render(await TeamWorkPage({ searchParams: Promise.resolve({ team: " team-fixture " }) }));
    expect(boundary.load).toHaveBeenCalledWith({ requestHeaders: expect.any(Headers), scope: { scope: "team", teamId: "team-fixture" } });
    expect(screen.getByText("Authorized team canvas")).toBeTruthy();
  });
  it("preserves a denied scope without falling back to personal work", async () => {
    boundary.load.mockResolvedValue({ status: "forbidden" });
    render(await TeamWorkPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText("forbidden")).toBeTruthy();
    expect(screen.queryByText("Authorized team canvas")).toBeNull();
    expect(boundary.load).toHaveBeenCalledTimes(1);
  });
  it("resolves direct entry to a server-authorized team and requests its scope", async () => {
    boundary.load.mockResolvedValueOnce({ status: "ready", scopeAvailable: { teamIds: ["fixture-team"] } })
      .mockResolvedValueOnce({ status: "ready", view: { path: "dashboard" } });
    render(await TeamWorkPage({ searchParams: Promise.resolve({}) }));
    expect(boundary.load).toHaveBeenLastCalledWith({ requestHeaders: expect.any(Headers), scope: { scope: "team", teamId: "fixture-team" } });
    expect(screen.getByText("Authorized team canvas")).toBeTruthy();
  });
});
