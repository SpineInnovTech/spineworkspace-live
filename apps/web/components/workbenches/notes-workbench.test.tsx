// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { NotesWorkbench } from "./notes-workbench";

const destination = {
  id: "notes",
  label: "Notes",
  href: "/workspace/personal/notes",
  group: "personal",
} as never;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderNotes() {
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <NotesWorkbench destination={destination} />
    </SWRConfig>
  );
}

function mockMemoryTool(handler: (tool: string) => { status: number; body: unknown }) {
  const fetchMock = vi.fn(async (input: string | Request, _init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    const tool = url.endsWith("/tool/memory.read")
      ? "memory.read"
      : url.endsWith("/tool/memory.propose")
        ? "memory.propose"
        : null;
    if (!tool) return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
    const { status, body } = handler(tool);
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const readResponse = {
  memory: {
    scope: "user",
    scopeId: "usr_1",
    entries: [
      {
        id: "note-1",
        key: "personal_note:1",
        value: {
          title: "Onboarding follow-ups",
          body: "Send the technical checklist to the deployment team.",
          tags: ["onboarding"],
          linkedEntities: [{ id: "acct-1", name: "Acme Deployment", type: "account" }],
        },
        category: "personal_note",
        timestamp: "2026-10-03T09:00:00.000Z",
      },
      {
        id: "note-bad",
        key: "personal_note:2",
        value: "not-a-note-object",
        category: "personal_note",
        timestamp: "2026-10-03T09:05:00.000Z",
      },
    ],
  },
};

describe("NotesWorkbench", () => {
  it("renders live personal-memory notes and skips malformed entries", async () => {
    mockMemoryTool(() => ({ status: 200, body: readResponse }));

    renderNotes();

    expect(await screen.findByText("Onboarding follow-ups")).toBeTruthy();
    expect(
      screen.getByText("Send the technical checklist to the deployment team.")
    ).toBeTruthy();
    // Malformed entries never render a fabricated note.
    expect(screen.queryByText("not-a-note-object")).toBeNull();
    expect(screen.queryByText(/Sarah Kimura/)).toBeNull();
  });

  it("surfaces a tenant/role denial when the memory read returns 403", async () => {
    mockMemoryTool((tool) =>
      tool === "memory.read"
        ? { status: 403, body: { message: "forbidden" } }
        : { status: 200, body: {} }
    );

    renderNotes();

    expect(await screen.findByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("You are not permitted to read personal memory.")).toBeTruthy();
  });

  it("surfaces unavailable when the memory read fails on transport", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderNotes();

    expect(await screen.findByRole("status", { name: "Notes unavailable" })).toBeTruthy();
    expect(screen.getByText("Personal notes are temporarily unavailable.")).toBeTruthy();
  });

  it("renders an honest empty state when no notes are stored", async () => {
    mockMemoryTool(() => ({ status: 200, body: { memory: { scope: "user", scopeId: "usr_1", entries: [] } } }));

    renderNotes();

    expect(await screen.findByText("No notes found")).toBeTruthy();
    expect(screen.getByText("Select a note or create a new one")).toBeTruthy();
  });

  it("proposes a new note through the governed memory.propose path", async () => {
    const fetchMock = mockMemoryTool((tool) =>
      tool === "memory.read"
        ? { status: 200, body: { memory: { scope: "user", scopeId: "usr_1", entries: [] } } }
        : {
            status: 200,
            body: { proposal: { id: "prop_1", status: "pending", governance: { requiresHITL: true } } },
          }
    );

    renderNotes();
    fireEvent.click(await screen.findByRole("button", { name: /New note/ }));

    const titleInput = screen.getByPlaceholderText("Note title...");
    fireEvent.change(titleInput, { target: { value: "Renewal notes" } });
    const body = screen.getByPlaceholderText(/Write your note/);
    fireEvent.change(body, { target: { value: "Check renewal clause 4." } });

    fireEvent.click(screen.getByRole("button", { name: /Save note/ }));

    await waitFor(() => {
      const proposeCall = fetchMock.mock.calls.find(
        (c) => String(typeof c[0] === "string" ? c[0] : c[0].url).endsWith("/tool/memory.propose")
      );
      expect(proposeCall).toBeTruthy();
      const sent = JSON.parse((proposeCall![1] as RequestInit).body as string) as Record<string, unknown>;
      expect(sent.scope).toBe("user");
      expect(sent.category).toBe("personal_note");
      expect((sent.data as { title: string }).title).toBe("Renewal notes");
    });
    expect(
      await screen.findByText(/Note proposed for personal memory — governance status: pending./)
    ).toBeTruthy();
  });
});