// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ControlEvidence, ControlView } from "@spineworkspace/contracts";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { ControlConsole } from "./control-console";
const scope = { tenantId: "ops", workspaceId: "ops-workspace", userId: "operator" };
function fixture(view: ControlView = "tenants"): ControlEvidence {
  return {
    version: "control-console.v1",
    scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId },
    view,
    observedAt: "2026-11-10T00:00:00Z",
    authority: {
      role: "operator",
      grantedAt: "2026-01-01T00:00:00Z",
      grantedBy: "reviewed-admin",
      expiresAt: null,
    },
    tenants:
      view === "tenants"
        ? [
            {
              id: "tenant-fixture",
              name: "Fixture Tenant",
              slug: "fixture",
              plan: "team",
              status: "active",
              workspaceCount: 1,
              memberCount: 2,
              updatedAt: "2026-01-01T00:00:00Z",
              revision: "a".repeat(64),
            },
          ]
        : [],
    releases: [],
    incidents: [],
    events: [],
    truncated: false,
  };
}
let root: Root, container: HTMLDivElement, cache: Cache<unknown>, data: ControlEvidence;
let respond: (url: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  cache = new Map();
  data = fixture();
  respond = async (_url, init) =>
    Response.json({ scope: new Headers(init?.headers).get(BOARD_SCOPE_HEADER), data });
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init?: RequestInit) => respond(url, init))
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(next: BoardScope = scope, view: ControlView = "tenants") {
  await act(async () =>
    root.render(
      <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
        <BoardScopeProvider scope={next}>
          <ControlConsole view={view} />
        </BoardScopeProvider>
      </SWRConfig>
    )
  );
}
function button(text: string) {
  const found = [...container.querySelectorAll("button")].find((b) => b.textContent === text);
  if (!found) throw new Error(`Missing ${text}`);
  return found;
}
async function note(value: string) {
  await act(async () => {
    const element = container.querySelector("textarea")!;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(
      element,
      value
    );
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
it("uses the panel title for an incident and a recorded operator action", async () => {
  data = fixture("incidents");
  data.incidents = [
    {
      id: "inc-fixture",
      tenantId: "ops",
      title: "Fixture drift",
      severity: "high",
      state: "open",
      revision: 1,
      createdBy: "operator",
      createdAt: "2026-11-10T00:00:00Z",
      updatedBy: "operator",
      updatedAt: "2026-11-10T00:00:00Z",
    },
  ];
  data.events = [
    {
      id: "evt-fixture",
      operation: "record_incident",
      targetId: "inc-fixture",
      actorId: "operator",
      at: "2026-11-10T00:00:00Z",
      reason: "Recorded from the fixture",
    },
  ];
  await render(scope, "incidents");
  const incident = [...container.querySelectorAll("strong")].find((node) => node.textContent === "Fixture drift");
  const action = [...container.querySelectorAll("strong")].find((node) => node.textContent === "record incident");
  expect(incident?.className).toContain("text-sm");
  expect(incident?.className).toContain("font-semibold");
  expect(incident?.className).toContain("leading-6");
  expect(action?.className).toContain("text-sm");
  expect(action?.className).toContain("font-semibold");
  expect(action?.className).toContain("leading-6");
});
it("shows actual records, source times and operational controls", async () => {
  await render();
  const operatorView = container.querySelector('[aria-label="Operator views"] [aria-current="page"]');
  expect(operatorView?.textContent).toBe("Tenants");
  expect(operatorView?.className).toContain("bg-primary");
  expect(container.textContent).toContain("Fixture Tenant");
  const tenant = [...container.querySelectorAll("strong")].find((node) => node.textContent === "Fixture Tenant");
  const identifier = [...container.querySelectorAll("div")].find((node) => node.textContent === "tenant-fixture · fixture");
  expect(tenant?.className).toContain("text-sm");
  expect(tenant?.className).toContain("font-semibold");
  expect(tenant?.className).toContain("leading-6");
  expect(identifier?.className).toContain("font-mono");
  expect(identifier?.className).toContain("text-sm");
  expect(identifier?.className).toContain("leading-6");
  expect(identifier?.className).not.toContain("text-xs");
  expect(container.textContent).toContain("2 / 1");
  expect(button("Rename")).toBeTruthy();
  expect(container.textContent).toContain("Immutable change history");
});
it.each([401, 403, 409, 503])("hides earlier operator records after HTTP%s", async (status) => {
  await render();
  respond = async () => Response.json({ error: "denied" }, { status });
  await act(async () => button("Refresh").click());
  expect(container.textContent).not.toContain("Fixture Tenant");
  expect(container.textContent).not.toContain("Rename");
  expect(container.textContent).toContain("Previous records are hidden");
});
it.each(["tenantId", "workspaceId", "userId"] as const)(
  "clears operator records when %s changes",
  async (key) => {
    await render();
    respond = () => new Promise(() => {});
    await render({ ...scope, [key]: "new" });
    expect(container.textContent).not.toContain("Fixture Tenant");
    const status = [...container.querySelectorAll('[role="status"]')].find((node) =>
      node.textContent?.includes("Checking operator access")
    );
    expect(status?.className).toContain("text-sm");
    expect(status?.className).toContain("leading-6");
  }
);
it("requires a separate immutable audit read before confirming mutation", async () => {
  await render();
  await act(async () => button("Rename").click());
  await note("Reviewed fixture rename");
  let release: (() => void) | undefined;
  const eventId = `pce_${crypto.randomUUID()}`;
  respond = async (_url, init) => {
    if (init?.method === "POST") {
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      data = {
        ...data,
        events: [
          {
            id: eventId,
            operation: "rename_tenant",
            targetId: "tenant-fixture",
            actorId: "operator",
            at: "2026-11-10T00:00:00Z",
            reason: "Reviewed fixture rename",
          },
        ],
      };
      return Response.json({
        scope: boardScopeKey(scope),
        accepted: true,
        eventId,
        targetId: "tenant-fixture",
      });
    }
    return Response.json({ scope: boardScopeKey(scope), data });
  };
  await act(async () => {
    const form = container.querySelector("form")!;
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  expect(vi.mocked(fetch).mock.calls.filter((call) => call[1]?.method === "POST")).toHaveLength(1);
  expect(container.textContent).not.toContain("read back independently");
  await act(async () => release?.());
  expect(container.textContent).toContain("read back independently");
  expect(vi.mocked(fetch).mock.calls.at(-1)?.[1]?.method).not.toBe("POST");
});
it("does not present an acknowledgement as a verified change", async () => {
  await render();
  await act(async () => button("Rename").click());
  await note("Fixture note");
  respond = async (_url, init) =>
    init?.method === "POST"
      ? Response.json({
          scope: boardScopeKey(scope),
          accepted: true,
          eventId: `pce_${crypto.randomUUID()}`,
          targetId: "tenant-fixture",
        })
      : Response.json({ scope: boardScopeKey(scope), data });
  await act(async () =>
    container
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  expect(container.textContent).toContain("could not be confirmed");
  expect(container.textContent).not.toContain("read back independently");
});
it("shows empty release records as unobserved and observer access without writes", async () => {
  data = fixture("releases");
  await render(scope, "releases");
  expect(container.textContent).toContain("No deployment records exist");
  expect(container.textContent).toContain("does not deploy");
  data = fixture();
  data.authority.role = "observer";
  await render();
  expect(container.textContent).toContain("Read access");
  expect(container.textContent).not.toContain("Rename");
});
