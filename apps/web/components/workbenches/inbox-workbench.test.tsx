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
});
