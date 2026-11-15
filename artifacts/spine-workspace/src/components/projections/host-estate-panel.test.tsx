/** @vitest-environment jsdom */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HostEstatePanel } from "./host-estate-panel";

describe("HostEstatePanel", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shows an honest empty estate when no host has reported", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ hosts: [] }), { status: 200 }))
    );

    render(<HostEstatePanel />);

    expect(await screen.findByText(/No hosts have reported yet/i)).toBeTruthy();
    expect(screen.getByText("Reported hosts").closest("details")?.open).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("0 hosts reported");
  });

  it("lists only hosts returned by the discovery route", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        expect(String(input)).toBe("/api/onboarding/host-discovery");
        return new Response(
          JSON.stringify({
            hosts: [{ id: "cursor", kind: "editor", status: "discovered" }],
          }),
          { status: 200 }
        );
      })
    );

    render(<HostEstatePanel />);

    expect(await screen.findByText("cursor")).toBeTruthy();
    expect(screen.getByText(/editor · reported/i)).toBeTruthy();
  });

  it("does not invent hosts when discovery is unauthorized", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 401 })));

    render(<HostEstatePanel />);

    await waitFor(() => {
      expect(screen.getByText(/not available for this session/i)).toBeTruthy();
    });
    expect(screen.queryByText("cursor")).toBeNull();
  });
});
