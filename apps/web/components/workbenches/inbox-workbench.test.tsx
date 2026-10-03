// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { InboxWorkbench } from "./inbox-workbench";

const destination = {
  id: "inbox",
  label: "Inbox",
  href: "/workspace/inbox",
  group: "my-work",
} as never;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderInbox() {
  // Fresh SWR cache per test — the hook runs with revalidate:false, so a
  // shared cache would serve the previous test's response.
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <InboxWorkbench destination={destination} />
    </SWRConfig>
  );
}

function mockInboxTool(payload: unknown, status = 200) {
  const fetchMock = vi.fn(async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.includes("/tool/inbox.list")) {
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
      expect(body.status).toBeDefined();
      return new Response(JSON.stringify(payload), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const inboxRow = {
  id: "inbox-1",
  source: "email",
  sender: "Priya Raman",
  subject: "Renewal question for Acme deployment",
  preview: "Can we discuss the renewal terms before Friday?",
  timestamp: "10:42 AM",
  urgency: "high",
  linkedEntities: [{ id: "acct-1", type: "account", name: "Acme Deployment" }],
};

describe("InboxWorkbench", () => {
  it("renders live MCP Pool inbox rows and never a fixture item", async () => {
    mockInboxTool({ items: [inboxRow], total: 1 });

    renderInbox();

    expect((await screen.findAllByText("Renewal question for Acme deployment")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Priya Raman").length).toBeGreaterThan(0);
    expect(screen.getByText("Email")).toBeTruthy();
    expect(screen.getAllByText("High").length).toBeGreaterThan(0);
    // Old fixture senders/subjects must never render.
    expect(screen.queryByText(/Sarah Chen/)).toBeNull();
    expect(screen.queryByText(/Q3 pricing approval/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the MCP Pool read returns 403", async () => {
    mockInboxTool({ message: "forbidden" }, 403);

    renderInbox();

    expect(await screen.findByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("You are not permitted to read this inbox.")).toBeTruthy();
  });

  it("surfaces unavailable when the MCP Pool read fails without a status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderInbox();

    expect(await screen.findByRole("status", { name: "Inbox unavailable" })).toBeTruthy();
    expect(screen.getByText("Inbox is temporarily unavailable.")).toBeTruthy();
  });

  it("renders an honest empty state when the MCP Pool returns no items", async () => {
    mockInboxTool({ items: [], total: 0 });

    renderInbox();

    expect(await screen.findByText("No items match this filter")).toBeTruthy();
    expect(screen.getByText("Select an item to read")).toBeTruthy();
  });
});