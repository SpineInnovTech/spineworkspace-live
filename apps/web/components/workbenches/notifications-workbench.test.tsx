// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NotificationsWorkbench } from "./notifications-workbench";

const destination = {
  id: "notifications",
  label: "Notifications",
  href: "/workspace/notifications",
  group: "my-work",
} as never;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mockFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn(async () => response));
}

describe("NotificationsWorkbench", () => {
  it("renders a live Spine signal and never a fixture customer signal", async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          degraded: false,
          businessContext: {
            signals: [
              {
                id: "sig-1",
                name: "Renewal risk",
                status: "active",
                data: { severity: "high", description: "Renewal is at risk." },
              },
            ],
            work: [],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<NotificationsWorkbench destination={destination} />);
    expect(await screen.findByText("Renewal risk")).toBeTruthy();
    expect(screen.queryByText(/CloudMatrix/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the signal read returns 403", async () => {
    mockFetch(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));
    render(<NotificationsWorkbench destination={destination} />);
    expect(await screen.findByText("You are not permitted to read these notifications.")).toBeTruthy();
  });

  it("renders an honest empty state when no signals are reported", async () => {
    mockFetch(
      new Response(
        JSON.stringify({ degraded: false, businessContext: { signals: [], work: [] } }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    render(<NotificationsWorkbench destination={destination} />);
    expect(await screen.findByText("No signals in Spine.")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Loading signals from Spine…")).toBeNull());
  });
});
