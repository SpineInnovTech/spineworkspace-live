// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { boardScopeKey, BOARD_SCOPE_HEADER, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import type { BoardSurface, BoardOverview } from "@/lib/board-client";
import { BoardSurfaceView } from "./board-surface-view";
import { OverviewBoard } from "./overview-board";
import KnowledgePage from "@/app/(shell)/knowledge/page";

const scope: BoardScope = { userId: "fixture-user", tenantId: "fixture-tenant", workspaceId: "fixture-workspace" };
const surface: BoardSurface = {
  surface: "context/sources", title: "Context sources", description: "Owner evidence", state: "ready",
  asOf: "2026-11-10T10:00:00.000Z", source: "fixture-owner", traceId: "fixture-trace",
  columns: [{ key: "source", label: "Source" }],
  rows: [{ id: "private-row", cells: { source: "Previously authorized fixture source" } }],
};
const overview: BoardOverview = {
  tenantId: scope.tenantId, workspaceId: scope.workspaceId, role: "admin", asOf: surface.asOf, traceId: "fixture-trace",
  summaries: [{ id: "connections", label: "Sources", value: "Previously authorized fixture summary", state: "ready",
    detail: "Owner evidence", asOf: surface.asOf, source: "fixture-owner", drilldown: { href: "/context/sources", label: "Sources" } }],
};
let root: Root;
let container: HTMLDivElement;
let cache: Cache<unknown>;
let nextResponse: () => Promise<Response>;
let requests: Headers[];

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  cache = new Map();
  requests = [];
  nextResponse = async () => Response.json({ ok: true, data: surface, traceId: "fixture-trace" });
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init?: RequestInit) => {
    requests.push(new Headers(init?.headers));
    return nextResponse();
  }));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function render(nextScope = scope, kind: "surface" | "overview" = "surface") {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
      <BoardScopeProvider scope={nextScope}>
        {kind === "overview" ? <OverviewBoard /> : <BoardSurfaceView surfaceId="context/sources" title="Context sources" description="Source evidence" />}
      </BoardScopeProvider>
    </SWRConfig>,
  ));
}

it.each(["surface", "overview"])("does not request %s data without the server shell's scope", async (kind) => {
  await act(async () => root.render(
    <SWRConfig value={{ provider: () => cache }}>
      {kind === "overview" ? <OverviewBoard /> : <BoardSurfaceView surfaceId="context/sources" title="Context sources" description="Source evidence" />}
    </SWRConfig>,
  ));
  expect(requests).toHaveLength(0);
  expect(container.textContent).toContain("Workspace scope unavailable");
});

it.each([401, 403, 409, 503])("withholds the previous surface when refresh returns HTTP %s", async (status) => {
  await render();
  expect(container.textContent).toContain("Previously authorized fixture source");
  nextResponse = async () => Response.json({ ok: false, error: { code: "scope_or_owner_unavailable", message: "Current evidence unavailable" } }, { status });
  await act(async () => container.querySelector("button")!.click());
  expect(container.textContent).toContain("Current evidence unavailable");
  expect(container.textContent).not.toContain("Previously authorized fixture source");
  expect(container.textContent).not.toContain("Ready");
});

it.each(["userId", "tenantId", "workspaceId"] as const)("does not reuse another %s's cached surface while its own read is pending", async (field) => {
  await render();
  expect(container.textContent).toContain("Previously authorized fixture source");
  nextResponse = () => new Promise(() => {});
  const nextScope = { ...scope, [field]: "other-fixture-scope" };
  await render(nextScope);
  expect(container.textContent).not.toContain("Previously authorized fixture source");
  expect(requests.at(-1)?.get(BOARD_SCOPE_HEADER)).toBe(boardScopeKey(nextScope));
});

it.each(["unavailable", "denied", "not_configured"] as const)("withholds rows attached to an owner %s response", async (state) => {
  nextResponse = async () => Response.json({ ok: true, data: { ...surface, state, reason: "Current source cannot be read" } });
  await render();
  expect(container.textContent).toContain("Current source cannot be read");
  expect(container.textContent).not.toContain("Previously authorized fixture source");
});

it("withholds previous overview summaries after a denied refresh", async () => {
  nextResponse = async () => Response.json({ ok: true, data: overview });
  await render(scope, "overview");
  expect(container.textContent).toContain("Previously authorized fixture summary");
  nextResponse = async () => Response.json({ ok: false, error: { code: "forbidden", message: "Current access denied" } }, { status: 403 });
  await act(async () => container.querySelector("button")!.click());
  expect(container.textContent).toContain("Current access denied");
  expect(container.textContent).not.toContain("Previously authorized fixture summary");
});

it("keeps one console heading when a board surface is framed", async () => {
  await act(async () => root.render(<KnowledgePage />));
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  expect(container.querySelector("h1")?.textContent).toBe("Knowledge");
  expect(container.textContent).toContain("Workspace scope unavailable");
  expect(container.textContent).toContain("Platform");
});

it("renders projection provenance as a console card", async () => {
  const unresolved = { status: "unresolved" as const };
  nextResponse = async () =>
    Response.json({
      ok: true,
      data: {
        ...surface,
        projection: {
          projectionId: "proj-fixture",
          resolution: {
            role: { status: "resolved", value: "admin" },
            department: unresolved,
            industry: unresolved,
            connectorCategory: unresolved,
            activeContext: unresolved,
            policy: unresolved,
          },
          snapshot: { contextHash: "abc", freshnessAt: null, expiresAt: null, expired: false },
          coverage: "partial",
          quality: "recorded",
          confidence: null,
        },
      },
    });
  await render();
  const provenance = container.querySelector('[aria-label="Projection provenance"]');
  expect(provenance?.className).toContain("rounded-lg");
  expect(provenance?.className).toContain("bg-card");
  expect(provenance?.className).toContain("p-4");
  expect(provenance?.className).toContain("shadow-sm");
  expect(provenance?.className).not.toContain("bg-muted/40");
  expect(container.textContent).toContain("admin");
  expect(container.textContent).toContain("unresolved");
});

it("uses the console card inset for workspace scope", async () => {
  nextResponse = async () => Response.json({ ok: true, data: overview });
  await render(scope, "overview");
  const tenant = [...container.querySelectorAll("dd")].find((node) => node.textContent === scope.tenantId);
  const card = tenant?.closest("dl")?.parentElement;
  expect(card?.className).toContain("p-4");
  expect(card?.className).not.toContain("py-3");
});

it("uses the console mono line for a directory identifier", async () => {
  nextResponse = async () =>
    Response.json({
      ok: true,
      data: {
        ...surface,
        columns: [
          { key: "source", label: "Source" },
          { key: "id", label: "Record", format: "mono" },
          { key: "seen", label: "Seen", format: "timestamp" },
        ],
        rows: [
          {
            id: "private-row",
            cells: {
              source: "Previously authorized fixture source",
              id: "rec-fixture",
              seen: "2026-11-10T10:00:00.000Z",
            },
          },
        ],
      },
    });
  await render();
  const identifier = [...container.querySelectorAll("span")].find((node) => node.textContent === "rec-fixture");
  const seen = container.querySelector("time");
  expect(identifier?.className).toContain("font-mono");
  expect(identifier?.className).toContain("text-sm");
  expect(identifier?.className).toContain("leading-6");
  expect(identifier?.className).not.toContain("text-xs");
  expect(seen?.className).toContain("font-mono");
  expect(seen?.className).toContain("text-sm");
  expect(seen?.className).toContain("leading-6");
  expect(seen?.getAttribute("dateTime")).toBe("2026-11-10T10:00:00.000Z");
});

it("does not repeat the loaded surface title under the page heading", async () => {
  await render();
  const titles = [...container.querySelectorAll("h1,h2,h3")].map((node) => node.textContent);
  expect(titles.filter((title) => title === "Context sources")).toEqual(["Context sources"]);
  expect(container.textContent).toContain("Owner evidence");
  expect(container.textContent).toContain("Previously authorized fixture source");
});
