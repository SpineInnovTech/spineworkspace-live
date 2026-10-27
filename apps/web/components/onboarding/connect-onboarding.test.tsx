// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ConnectOnboarding } from "./connect-onboarding";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
function fixture(report = "waiting", records = 0) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("organization-schema")
        ? Response.json({ status: "base_ready" })
        : Response.json({
            host: { name: "ChatGPT", serverUrl: "https://gateway.example.test/mcp", report },
            projection: { status: "ready", records },
          })
    )
  );
}
it("keeps the flow compact, preserves destination, and does not repeat role/domain selection", async () => {
  fixture();
  render(
    <ConnectOnboarding
      domainLabel="Sales"
      organization="Northstar"
      nextPath="/workspace/work/sales/pipeline"
    />
  );
  await screen.findByText("No host report yet");
  expect(screen.getByRole("link", { name: "Continue to workbench" }).getAttribute("href")).toBe(
    "/workspace/work/sales/pipeline"
  );
  expect(screen.queryByRole("combobox")).toBeNull();
  expect(screen.getByText("Workspace setup details").closest("details")?.open).toBe(false);
  expect(screen.queryByText("Sync complete")).toBeNull();
});
it("copying a setup URL does not mark a host connected", async () => {
  fixture();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
  render(
    <ConnectOnboarding domainLabel="Sales" organization="Northstar" nextPath="/workspace/my-work" />
  );
  fireEvent.click(await screen.findByRole("button", { name: "Copy connection URL" }));
  await screen.findByRole("button", { name: "URL copied" });
  expect(screen.getByText("No host report yet")).toBeTruthy();
});
it("shows report evidence and existing records independently", async () => {
  fixture("received", 4);
  render(
    <ConnectOnboarding domainLabel="Sales" organization="Northstar" nextPath="/workspace/my-work" />
  );
  await screen.findByText("4 records available in your workbench.");
  expect(screen.getByText("Host report received")).toBeTruthy();
  expect(screen.queryByText(/sync complete/i)).toBeNull();
});
it("keeps failed status reads retryable and does not accept external next URLs", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  render(
    <ConnectOnboarding domainLabel="Sales" organization={null} nextPath="https://evil.test" />
  );
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: "Refresh connection status" }));
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(4));
  expect(screen.getByRole("link", { name: "Continue to workbench" }).getAttribute("href")).toBe(
    "/workspace/my-work"
  );
});

it("keeps connection evidence when organization schema JSON is malformed", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("organization-schema")
        ? new Response("not json")
        : Response.json({
            host: { name: "ChatGPT", serverUrl: null, report: "waiting" },
            projection: { status: "ready", records: 3 },
          })
    )
  );
  render(
    <ConnectOnboarding
      domainLabel="Sales"
      organization="Northstar"
      nextPath="/workspace/work/sales/dashboard"
    />
  );
  await screen.findByText("3 records available in your workbench.");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("Organization setup is awaiting verification.")).toBeTruthy();
});
