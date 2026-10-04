// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApprovalsWorkbench } from "./approvals-workbench";

const destination = {
  id: "approvals",
  label: "Approvals",
  href: "/workspace/approvals",
  group: "my-work",
} as never;

const candidate = {
  id: "mem-1",
  topic: "Churn signal detected for key account",
  category: "insight",
  content: "Usage dropped 40% after the last release on the largest deployment.",
  confidence: 0.82,
  lineage_ref: "sig-123",
  metadata: JSON.stringify({
    evidence: ["Usage metric trend from product usage"],
    risk: "medium",
    rationale: "Usage decline correlates with release 2.4.",
  }),
  created_at: "2026-10-03T10:00:00.000Z",
  updated_at: "2026-10-03T10:00:00.000Z",
  requested_by: "Twin",
  requested_at: "2026-10-03T11:00:00.000Z",
  request_source: "twin-observation",
  request_reason: "Proposed for organizational memory after signal triage.",
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn(async () => response));
}

describe("ApprovalsWorkbench", () => {
  it("renders live staged memory-promotion candidates from the pending read", async () => {
    mockFetch(new Response(JSON.stringify({ data: [candidate] }), { status: 200 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(await screen.findByText("Churn signal detected for key account")).toBeTruthy();
    expect(screen.getByText("Memory")).toBeTruthy();
    expect(screen.getByText("Medium risk")).toBeTruthy();
    expect(screen.getByText("82%")).toBeTruthy();
    expect(screen.getByText(/Proposed by/)).toBeTruthy();
    // No fixture approvals from old hardcoded arrays.
    expect(screen.queryByText(/Q3 budget increase/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the pending read returns 403", async () => {
    mockFetch(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(
      await screen.findByRole("status", { name: "Approvals unavailable" })
    ).toBeTruthy();
    expect(screen.getByText(/forbidden/)).toBeTruthy();
  });

  it("renders an honest empty state when no candidates are staged", async () => {
    mockFetch(new Response(JSON.stringify({ data: [] }), { status: 200 }));

    render(<ApprovalsWorkbench destination={destination} />);

    expect(
      await screen.findByRole("status", { name: "No pending approvals" })
    ).toBeTruthy();
    expect(screen.getByText("No pending memory-promotion candidates for this tenant.")).toBeTruthy();
  });

  function approvalCard() {
    const title = screen.getByText("Churn signal detected for key account");
    return within(title.closest("div.rounded-xl") as HTMLElement);
  }

  it("posts a governed approve decision and reflects the approved status", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/memory-promotion/pending")) {
        return new Response(JSON.stringify({ data: [candidate] }), { status: 200 });
      }
      if (url.includes("/api/memory-promotion/decision")) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Churn signal detected for key account");

    const approveButton = (await screen.findByRole("button", {
      name: "Approve",
      hidden: true,
    })) as HTMLButtonElement;
    fireEvent.click(approveButton);

    await waitFor(() => {
      const decisionCall = fetchMock.mock.calls.find((c) =>
        String(typeof c[0] === "string" ? c[0] : c[0].url).includes("/api/memory-promotion/decision")
      );
      expect(decisionCall).toBeTruthy();
      const body = JSON.parse((decisionCall![1] as RequestInit).body as string) as Record<string, unknown>;
      expect(body.memory_id).toBe("mem-1");
      expect(body.decision).toBe("approve");
    });
    expect(await waitFor(() => expect(approvalCard().getByText("Approved")).toBeTruthy()));
  });

  it("surfaces the decision error when the promotion decision is denied", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/memory-promotion/pending")) {
        return new Response(JSON.stringify({ data: [candidate] }), { status: 200 });
      }
      if (url.includes("/api/memory-promotion/decision")) {
        return new Response(
          JSON.stringify({ message: "Reviewer is not permitted to approve" }),
          { status: 403 }
        );
      }
      return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ApprovalsWorkbench destination={destination} />);
    await screen.findByText("Churn signal detected for key account");

    const approveButton = (await screen.findByRole("button", {
      name: "Approve",
      hidden: true,
    })) as HTMLButtonElement;
    fireEvent.click(approveButton);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText("Reviewer is not permitted to approve")).toBeTruthy();
    // The candidate stays pending — a denied decision must not flip status.
    const card = approvalCard();
    await waitFor(() => expect(card.getByText("Pending")).toBeTruthy());
    expect(card.queryByText("Approved")).toBeNull();
  });
});