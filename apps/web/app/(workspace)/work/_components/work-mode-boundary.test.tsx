// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const location = vi.hoisted(() => ({ query: "mode=unknown&scope=team&team=t1&entity=e1&workId=w1&projection=technical-account-success&filter=a&filter=b" }));
vi.mock("next/navigation", () => ({ usePathname: () => "/work/domains/customer-success/accounts", useSearchParams: () => new URLSearchParams(location.query) }));
import { WorkModeBoundary } from "./work-mode-boundary";
afterEach(cleanup);
it("keeps missing modes unavailable and preserves context on the supported route", () => {
  render(<WorkModeBoundary><p>Authorized view</p></WorkModeBoundary>);
  expect(screen.queryByText("Authorized view")).toBeNull();
  expect(screen.getByRole("status").textContent).toContain("Work mode unavailable");
  expect(screen.getByRole("link", { name: "Open supported Work view" }).getAttribute("href")).toBe("/work/domains/customer-success/accounts?scope=team&team=t1&entity=e1&workId=w1&projection=technical-account-success&filter=a&filter=b");
});
it.each(["", "mode=workbench", "mode=canvas", "mode=documents", "mode=table", "mode=graph", "mode=analytics", "mode=automations", "mode=twin", "surface=library"])("keeps supported mode %s inside the authorized route runtime", (query) => {
  location.query = query;
  render(<WorkModeBoundary><p>Authorized view</p></WorkModeBoundary>);
  expect(screen.getByText("Authorized view")).toBeDefined();
});
