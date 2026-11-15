// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SWRConfig } from "swr";

import { FavoritesWorkbench } from "./favorites-workbench";
import { KnowledgeWorkbench } from "./knowledge-workbench";
import { PersonalActivityWorkbench } from "./personal-activity-workbench";
import { RecentWorkWorkbench } from "./recent-work-workbench";

const destination = { id: "surface", label: "Surface", href: "/workspace", group: "personal" } as never;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockMemoryRead(handler: (body: Record<string, unknown>) => { status: number; body: unknown }) {
  const fetchMock = vi.fn(async (input: string | Request, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.includes("/api/workbench/tool/memory.read")) {
      const sent = typeof init?.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : {};
      const { status, body } = handler(sent);
      return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ error: "unexpected" }), { status: 500 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderWith(surfaces: React.ReactNode) {
  return render(<SWRConfig value={{ provider: () => new Map() }}>{surfaces}</SWRConfig>);
}

describe("memory-bound personal and knowledge surfaces", () => {
  it("Knowledge renders org-memory articles and skips malformed entries", async () => {
    const fetchMock = mockMemoryRead((sent) => {
      expect(sent.scope).toBe("org");
      expect(sent.category).toBe("knowledge");
      return {
        status: 200,
        body: {
          memory: {
            scope: "org",
            scopeId: "org_1",
            entries: [
              {
                id: "kb-1",
                key: "knowledge:1",
                value: {
                  title: "Enterprise onboarding playbook",
                  category: "playbook",
                  summary: "Steps to onboard an enterprise account with technical verification.",
                  department: "account-success",
                  twinRelevance: "Matches your current onboarding work.",
                },
                category: "knowledge",
                timestamp: "2026-10-03T08:00:00.000Z",
                source: "org-memory",
              },
              {
                id: "kb-bad",
                key: "knowledge:2",
                value: { title: "No category", summary: "Drifted entry." },
                category: "knowledge",
                timestamp: "2026-10-03T08:05:00.000Z",
              },
            ],
          },
        },
      };
    });

    renderWith(<KnowledgeWorkbench destination={destination} />);

    expect(await screen.findByText("Enterprise onboarding playbook")).toBeTruthy();
    expect(screen.getByText("Playbook")).toBeTruthy();
    expect(screen.getByText(/Matches your current onboarding work./)).toBeTruthy();
    expect(screen.queryByText("No category")).toBeNull();
    expect(fetchMock).toHaveBeenCalled();
  });

  it("Knowledge surfaces a tenant/role denial as Access denied", async () => {
    mockMemoryRead(() => ({ status: 403, body: { message: "forbidden" } }));

    renderWith(<KnowledgeWorkbench destination={destination} />);

    expect(await screen.findByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(
      screen.getByText("You are not permitted to read organizational knowledge.")
    ).toBeTruthy();
  });

  it("Favorites renders pinned personal-memory items and skips unknown types", async () => {
    mockMemoryRead((sent) => {
      expect(sent.scope).toBe("user");
      expect(sent.category).toBe("favorite");
      return {
        status: 200,
        body: {
          memory: {
            scope: "user",
            scopeId: "usr_1",
            entries: [
              {
                id: "fav-1",
                key: "favorite:1",
                value: {
                  name: "Acme renewal workspace",
                  type: "account",
                  subtitle: "Enterprise · Renewal Q4",
                  context: "Renewal tracking for the Acme deployment.",
                },
                category: "favorite",
                timestamp: "2026-10-03T07:00:00.000Z",
              },
              {
                id: "fav-bad",
                key: "favorite:2",
                value: { name: "Unknown kind", type: "spaceship" },
                category: "favorite",
                timestamp: "2026-10-03T07:30:00.000Z",
              },
            ],
          },
        },
      };
    });

    renderWith(<FavoritesWorkbench destination={destination} />);

    expect(await screen.findByText("Acme renewal workspace")).toBeTruthy();
    expect(screen.queryByText("Unknown kind")).toBeNull();
  });

  it("Recent work renders personal-memory recents", async () => {
    mockMemoryRead((sent) => {
      expect(sent.scope).toBe("user");
      expect(sent.category).toBe("recent_entity");
      return {
        status: 200,
        body: {
          memory: {
            scope: "user",
            scopeId: "usr_1",
            entries: [
              {
                id: "recent-1",
                key: "recent_entity:1",
                value: {
                  name: "Deployment health report",
                  type: "report",
                  context: "Integration health review",
                  resumePoint: "Resume at integration summary",
                  starred: true,
                },
                category: "recent_entity",
                timestamp: "2026-10-03T06:00:00.000Z",
              },
            ],
          },
        },
      };
    });

    renderWith(<RecentWorkWorkbench destination={destination} />);

    expect(await screen.findByText("Deployment health report")).toBeTruthy();
    expect(screen.getByText("Resume at integration summary")).toBeTruthy();
  });

  it("Personal activity renders the personal-memory timeline and an honest empty state", async () => {
    mockMemoryRead((sent) => {
      expect(sent.scope).toBe("user");
      expect(sent.category).toBe("personal_activity");
      return {
        status: 200,
        body: {
          memory: {
            scope: "user",
            scopeId: "usr_1",
            entries: [
              {
                id: "act-1",
                key: "personal_activity:1",
                value: {
                  type: "decision",
                  action: "Approved renewal discount",
                  detail: "10% discount approved for the Q4 renewal.",
                  entity: "Acme renewal",
                  entityType: "account",
                  outcome: "completed",
                },
                category: "personal_activity",
                timestamp: "2026-10-03T05:00:00.000Z",
              },
            ],
          },
        },
      };
    });

    renderWith(<PersonalActivityWorkbench destination={destination} />);

    expect(await screen.findByText("Approved renewal discount")).toBeTruthy();
    expect(screen.getByText("Completed")).toBeTruthy();
  });

  it("surfaces unavailable when the memory plane read fails on transport", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      })
    );

    renderWith(
      <>
        <FavoritesWorkbench destination={destination} />
        <RecentWorkWorkbench destination={destination} />
      </>
    );

    expect(await screen.findAllByRole("status", { name: "Favorites unavailable" })).toHaveLength(1);
    expect(await screen.findAllByRole("status", { name: "Recent work unavailable" })).toHaveLength(1);
    expect(screen.getAllByText("Favorites are temporarily unavailable.")).toHaveLength(1);
    expect(screen.getAllByText("Recent work is temporarily unavailable.")).toHaveLength(1);
  });

  it("renders honest empty states when no entries exist", async () => {
    mockMemoryRead(() => ({
      status: 200,
      body: { memory: { scope: "user", scopeId: "usr_1", entries: [] } },
    }));

    renderWith(
      <>
        <KnowledgeWorkbench destination={destination} />
        <FavoritesWorkbench destination={destination} />
        <RecentWorkWorkbench destination={destination} />
        <PersonalActivityWorkbench destination={destination} />
      </>
    );

    expect(await screen.findByText("No articles found")).toBeTruthy();
    expect(screen.getByText("No favorites found")).toBeTruthy();
    expect(screen.getByText("No recent items in this category")).toBeTruthy();
    expect(screen.getByText("No activity in this category")).toBeTruthy();
  });
});