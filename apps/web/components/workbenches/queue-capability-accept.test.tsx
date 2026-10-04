// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { QueueWorkbench } from "./queue-workbench";

const destination = {
  id: "queue",
  label: "Queue",
  href: "/workspace/queue",
  group: "my-work",
} as never;

describe("queue capability accept", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("enables Accept when the row carries a capability intent and runs prepare -> execute", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/spine/business-context")) {
        return new Response(
          JSON.stringify({
            degraded: false,
            source: "spine",
            businessContext: {
              work: [
                {
                  id: "work-cap-1",
                  name: "Approve account renewal",
                  status: "waiting_input",
                  data: {
                    work_type: "task",
                    status: "waiting_input",
                    objective: "Renewal approval for account 001",
                    priority: "high",
                    governance_prepare: {
                      capability_id: "crm.account.update",
                      input: { accountId: "001", fields: { Status: "Active" } },
                      expected_effects: [
                        {
                          description: "Account status is Active",
                          targetId: "001",
                          assertions: { Status: "Active" },
                        },
                      ],
                      work_id: "work-cap-1",
                    },
                  },
                },
              ],
              signals: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/api/capability/prepare")) {
        return new Response(
          JSON.stringify({
            success: true,
            execution_plan: { id: "xpl_q1" },
            governance_decision: { id: "gdc_q1", decision: "allowed" },
          }),
          { status: 201 }
        );
      }
      if (url.includes("/api/capability/execute")) {
        return new Response(
          JSON.stringify({
            state: "healthy",
            execution_id: "exe_q1",
            complete: true,
            reconciliation: { state: "reconciled" },
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<QueueWorkbench destination={destination} />);

    const row = await screen.findByText("Approve account renewal");
    expect(row).toBeTruthy();

    fireEvent.click(row);

    const acceptButton = (await screen.findByRole("button", { name: /Accept/i, hidden: true })) as HTMLButtonElement;
    expect(acceptButton.disabled).toBe(false);

    fireEvent.click(acceptButton);

    await waitFor(() => {
      const calls = fetchMock.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : c[0].url));
      expect(calls.some((url) => String(url).includes("/api/capability/prepare"))).toBe(true);
      expect(calls.some((url) => String(url).includes("/api/capability/execute"))).toBe(true);
    });

    const prepareCall = fetchMock.mock.calls.find((c) =>
      String(typeof c[0] === "string" ? c[0] : c[0].url).includes("/api/capability/prepare")
    );
    const prepareBody = JSON.parse((prepareCall![1] as RequestInit).body as string) as Record<string, unknown>;
    expect(prepareBody.capability_id).toBe("crm.account.update");
    expect(prepareBody.work_id).toBe("work-cap-1");

    const executeCall = fetchMock.mock.calls.find((c) =>
      String(typeof c[0] === "string" ? c[0] : c[0].url).includes("/api/capability/execute")
    );
    const executeBody = JSON.parse((executeCall![1] as RequestInit).body as string) as Record<string, unknown>;
    expect(executeBody.execution_plan_id).toBe("xpl_q1");
    expect(executeBody.governance_decision_id).toBe("gdc_q1");
  });

  it("accepts ordinary Work through a canonical status update", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/spine/work/work-no-cap")) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(
        JSON.stringify({
          degraded: false,
          source: "spine",
          businessContext: {
            work: [
                {
                  id: "work-no-cap",
                  name: "Manual review",
                  status: "blocked",
                  data: { work_type: "task", status: "blocked", objective: "Review documentation" },
                },
            ],
            signals: [],
          },
        }),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<QueueWorkbench destination={destination} />);
    fireEvent.click(await screen.findByText("Manual review"));

    const acceptButton = (await screen.findByRole("button", { name: /Accept/i, hidden: true })) as HTMLButtonElement;
    expect(acceptButton.disabled).toBe(false);
    fireEvent.click(acceptButton);
    await waitFor(() => {
      const update = fetchMock.mock.calls.find(([input]) =>
        String(typeof input === "string" ? input : input.url).includes("/api/spine/work/work-no-cap")
      );
      expect(update).toBeDefined();
      expect(update![1].method).toBe("PATCH");
      expect(JSON.parse(update![1].body as string)).toEqual({ status: "in_progress" });
    });
    expect(fetchMock.mock.calls.some(([input]) =>
      String(typeof input === "string" ? input : input.url).includes("/api/capability/")
    )).toBe(false);
  });
});
