// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { EmailWorkbench } from "./email-workbench";

const destination = {
  id: "email",
  label: "Email",
  href: "/workspace/communications/email",
  group: "communications",
} as never;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderEmail() {
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <EmailWorkbench destination={destination} />
    </SWRConfig>
  );
}

function mockInboxList(payload: unknown, status = 200) {
  const fetchMock = vi.fn(async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.includes("/tool/inbox.list")) {
      const sent = typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {};
      expect(Array.isArray(sent.source)).toBe(true);
      expect((sent.source as string[]).join(",")).toBe("email");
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

const emailRow = {
  id: "email-1",
  source: "email",
  sender: "Marcus Webb",
  subject: "Security review sign-off",
  preview: "The security review passed. Sign-off attached.",
  timestamp: "09:15 AM",
  urgency: "normal",
  linkedEntities: [{ id: "acct-9", type: "account", name: "Vertex Industries" }],
};

describe("EmailWorkbench", () => {
  it("renders live MCP Pool email rows filtered to the email source", async () => {
    mockInboxList({ items: [emailRow], total: 1 });

    renderEmail();

    expect(await screen.findByText("Security review sign-off")).toBeTruthy();
    expect(screen.getAllByText("Marcus Webb").length).toBeGreaterThan(0);
    // Old fixture senders must never render.
    expect(screen.queryByText(/Sarah Kimura/)).toBeNull();
    expect(screen.queryByText(/Q3 pricing approval/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the email read returns 403", async () => {
    mockInboxList({ message: "forbidden" }, 403);

    renderEmail();

    expect(await screen.findByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("You are not permitted to read email.")).toBeTruthy();
  });

  it("surfaces unavailable when the email read fails on transport", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderEmail();

    expect(await screen.findByRole("status", { name: "Email unavailable" })).toBeTruthy();
    expect(screen.getByText("Email is temporarily unavailable.")).toBeTruthy();
  });

  it("renders an honest empty state when no email rows exist", async () => {
    mockInboxList({ items: [], total: 0 });

    renderEmail();

    expect(await screen.findByText("No emails here")).toBeTruthy();
    expect(screen.getByText("Select an email to read")).toBeTruthy();
  });
});