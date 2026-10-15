// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const inboxState = {
  items: [] as Array<Record<string, unknown>>,
  isLoading: false,
  error: undefined as unknown,
};

vi.mock("@/lib/spine-network/hooks", () => ({
  useInboxList: () => ({
    data: { items: inboxState.items, total: inboxState.items.length },
    isLoading: inboxState.isLoading,
    error: inboxState.error,
    mutate: async () => undefined,
  }),
}));

import { InboxWorkbench } from "./inbox-workbench";

const destination = { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" } as never;

afterEach(() => {
  cleanup();
  inboxState.items = [];
  inboxState.isLoading = false;
  inboxState.error = undefined;
});

describe("InboxWorkbench", () => {
  it("renders an empty inbox without fixture customers", () => {
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByRole("status").textContent).toContain("No inbox items");
    expect(document.body.textContent).not.toMatch(/Sarah Kimura|Bravo Industries|Acme Corp/);
  });

  it("says the inbox is unavailable when the read fails", () => {
    inboxState.error = new Error("mcp down");
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getByRole("status").textContent).toContain("Inbox is unavailable");
  });

  it("lists a mapped inbox row and does not invent a Twin summary", () => {
    inboxState.items = [
      {
        id: "msg-1",
        source: "email",
        sender: "Ada Lovelace",
        subject: "Renewal note",
        preview: "Please review the clause.",
        urgency: "high",
        read: false,
      },
    ];
    render(<InboxWorkbench destination={destination} />);
    expect(screen.getAllByText("Ada Lovelace").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Renewal note").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/Item from email|% confidence/);
  });

  it("allows reviewing and executing a Twin proposed action through the governed execution dialog", async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | Request) => {
      const url = typeof input === "string" ? input : input.url;
      if (url.includes("/api/capability/prepare")) {
        return new Response(
          JSON.stringify({
            execution_plan: { id: "plan_test_123", capabilityId: "google.workspace.gmail.apply_label" },
            governance_decision: { id: "dec_test_123", decision: "approval_required", reasonCodes: ["REQUIRES_HUMAN_CONFIRMATION"] },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/api/capability/execute")) {
        return new Response(
          JSON.stringify({
            receipt_id: "rcpt_test_456",
            status: "executed",
            reconciled: true,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/api/capability/verify-receipt")) {
        return new Response(
          JSON.stringify({
            valid: true,
            reconciled: true,
            cryptographicallyVerified: true,
            algorithm: "HMAC-SHA256",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("Not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    inboxState.items = [
      {
        id: "msg-2",
        source: "email",
        sender: "Grace Hopper",
        subject: "Contract follow-up",
        preview: "Need to tag this account for follow-up.",
        urgency: "urgent",
        read: false,
        twinContext: {
          summary: "Identified high-priority contract clause requiring tag",
          draftReply: "",
          proposedAction: "Tag with Follow-up",
          confidence: 94,
        },
      },
    ];
    render(<InboxWorkbench destination={destination} />);

    // Click row to select
    const rows = screen.getAllByText("Grace Hopper");
    rows[0].click();

    // Verify detail panel shows message body
    expect(screen.getAllByText("Need to tag this account for follow-up.").length).toBeGreaterThan(0);

    // Verify Twin proposed action and button
    expect(screen.getByText("Tag with Follow-up")).toBeDefined();
    const actionBtn = screen.getByText("Review & Execute Action");
    expect(actionBtn).toBeDefined();
    actionBtn.click();

    // Verify Dialog opened and requested prepare
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/capability/prepare",
      expect.objectContaining({
        method: "POST",
      })
    );
  });
});
