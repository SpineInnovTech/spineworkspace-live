// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NotificationsWorkbench } from "./notifications-workbench";
import { QueueWorkbench } from "./queue-workbench";

const destination = {
  id: "queue",
  label: "Queue",
  href: "/workspace/queue",
  group: "my-work",
} as never;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("queue and notifications read Spine", () => {
  it("renders a blocked work row and a signal, never a fixture customer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({
            degraded: false,
            businessContext: {
              work: [
                {
                  id: "work-9",
                  name: "Waiting on legal clause",
                  status: "waiting_input",
                  data: { work_type: "task", status: "waiting_input", objective: "Clause review" },
                },
              ],
              signals: [
                {
                  id: "sig-9",
                  name: "Renewal window opened",
                  status: "active",
                  data: { severity: "high", description: "Renewal is inside the window." },
                },
              ],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    render(<QueueWorkbench destination={destination} />);
    expect(await screen.findByText("Waiting on legal clause")).toBeTruthy();
    expect(screen.queryByText(/Acme/)).toBeNull();

    cleanup();
    render(<NotificationsWorkbench destination={destination} />);
    expect(await screen.findByText("Renewal window opened")).toBeTruthy();
    expect(screen.queryByText(/CloudMatrix/)).toBeNull();
    await waitFor(() => expect(screen.queryByText("Loading signals from Spine…")).toBeNull());
  });

  it("surfaces spine 403 as denied, not unavailable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: "projection_not_authorized" }), { status: 403 }))
    );

    render(<QueueWorkbench destination={destination} />);
    expect(await screen.findByText("You are not permitted to read this queue.")).toBeTruthy();

    cleanup();
    render(<NotificationsWorkbench destination={destination} />);
    expect(await screen.findByText("You are not permitted to read these notifications.")).toBeTruthy();
  });
});
