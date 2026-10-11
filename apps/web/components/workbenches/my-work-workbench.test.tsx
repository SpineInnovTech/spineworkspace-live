// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MyWorkWorkbench } from "./my-work-workbench";

const destination = {
  id: "my-work",
  label: "My Work",
  href: "/workspace/my-work",
  group: "my-work",
} as never;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mockFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn(async () => response));
}

describe("MyWorkWorkbench", () => {
  it("renders live Spine work rows mapped by kind and never a fixture customer", async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          degraded: false,
          data: { businessContext: {
            work: [
              {
                id: "work-1",
                name: "Review contract",
                status: "in_progress",
                data: { work_type: "task", priority: "high", objective: "Check terms", due_at: "2026-10-05T00:00:00.000Z" },
              },
              {
                id: "work-2",
                name: "Approve discount",
                status: "waiting_approval",
                data: { work_type: "approval", priority: "urgent", objective: "Discount approval" },
              },
              {
                id: "work-3",
                name: "Waiting on vendor",
                status: "waiting_input",
                data: { work_type: "queue", priority: "medium", objective: "Vendor response" },
              },
              {
                id: "work-4",
                name: "Renewal milestone",
                status: "ready",
                data: { work_type: "deadline", priority: "low", objective: "Milestone due" },
              },
            ],
          } },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<MyWorkWorkbench destination={destination} />);
    expect(await screen.findByText("Review contract")).toBeTruthy();
    expect(screen.getByText("Approve discount")).toBeTruthy();
    expect(screen.getByText("Waiting on vendor")).toBeTruthy();
    expect(screen.getByText("Renewal milestone")).toBeTruthy();
    // No fixture customer names from old hardcoded arrays.
    expect(screen.queryByText(/Acme/)).toBeNull();
    expect(screen.queryByText(/CloudMatrix/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the canonical read returns 403", async () => {
    mockFetch(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));
    render(<MyWorkWorkbench destination={destination} />);
    expect(await screen.findByText("You are not permitted to read these work items.")).toBeTruthy();
  });

  it("surfaces unavailable when the canonical read is degraded", async () => {
    mockFetch(new Response(JSON.stringify({ degraded: true, data: { businessContext: {} } }), { status: 200 }));
    render(<MyWorkWorkbench destination={destination} />);
    expect(
      await screen.findByText("Work projection unavailable — the canonical read did not complete.")
    ).toBeTruthy();
  });

  it("renders an honest empty state when no work is reported", async () => {
    mockFetch(
      new Response(
        JSON.stringify({ degraded: false, data: { businessContext: { work: [] } } }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    render(<MyWorkWorkbench destination={destination} />);
    expect(await screen.findByText("No open work reported.")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Loading work…")).toBeNull());
  });

  it("renders assembled v1 work slices without a businessContext envelope", async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          contractVersion: "workbench-route.v1",
          authorization: "ok",
          degraded: false,
          work: {
            status: "ready",
            data: [
              {
                workId: "work-9",
                workType: "task",
                title: "Confirm renewal owner",
                objective: "Name the owner",
                status: "in_progress",
                priority: "high",
                dueAt: null,
                relatedEntityIds: [],
              },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    render(<MyWorkWorkbench destination={destination} />);
    expect(await screen.findByText("Confirm renewal owner")).toBeTruthy();
    expect(screen.getByText("Name the owner")).toBeTruthy();
  });
});
