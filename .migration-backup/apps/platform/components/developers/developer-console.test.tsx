// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { DeveloperConsoleSnapshot } from "@spineworkspace/contracts";
import { DeveloperConsole, type DeveloperPanel } from "./developer-console";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
function fixture(): DeveloperConsoleSnapshot {
  return {
    scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId },
    coverage: "console_api_checks",
    asOf: "2026-11-10T12:00:00Z",
    operations: [
      {
        operationId: "session_actor",
        label: "Current identity",
        method: "GET",
        path: "/api/v1/workbench/actor",
      },
    ],
    requests: [],
    usage: {
      since: "2026-11-09T12:00:00Z",
      requests: 0,
      completed: 0,
      errors: 0,
      averageDurationMs: null,
    },
    webhookRuntime: {
      available: false,
      allowedOrigins: [],
      eventTypes: ["developer.check.completed"],
    },
    webhooks: [],
    deliveries: [],
  };
}
let root: Root, container: HTMLDivElement, evidence: DeveloperConsoleSnapshot;
let respond: (path: string, init?: RequestInit) => Promise<Response>;
let calls: { path: string; init?: RequestInit }[];
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  evidence = fixture();
  calls = [];
  respond = async () => Response.json(evidence);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init?: RequestInit) => {
      calls.push({ path, init });
      return respond(path, init);
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(panel: DeveloperPanel = "playground", selected = scope) {
  await act(async () => root.render(<DeveloperConsole scope={selected} panel={panel} />));
}
function button(text: string) {
  const found = [...container.querySelectorAll("button")].find((item) => item.textContent === text);
  if (!found) throw new Error("Missing button: " + text);
  return found;
}
it.each(["playground", "webhooks", "logs", "usage"] as DeveloperPanel[])(
  "renders real main panel %s with an explicit empty/unconfigured state",
  async (panel) => {
    await render(panel);
    expect(container.textContent).not.toContain("Loading saved");
    expect(container.textContent).toContain("Activity covers API checks");
    expect(calls[0].init?.headers).toEqual({ [BOARD_SCOPE_HEADER]: boardScopeKey(scope) });
    if (panel === "webhooks") {
      expect(container.textContent).toContain("Delivery runtime unavailable");
      expect(button("Save paused endpoint").disabled).toBe(true);
    }
  }
);
it.each([401, 403, 503])(
  "clears stale activity and pauses controls after owner HTTP %s",
  async (status) => {
    evidence.requests = [
      {
        id: "dck_existing",
        actorId: scope.userId,
        operationId: "session_actor",
        method: "GET",
        path: "/api/v1/workbench/actor",
        state: "completed",
        statusCode: 200,
        durationMs: 1,
        createdAt: evidence.asOf,
        completedAt: evidence.asOf,
      },
    ];
    await render();
    respond = async () => Response.json({ error: "unavailable" }, { status });
    await act(async () => button("Refresh saved activity").click());
    expect(container.textContent).not.toContain("dck_existing");
    expect(container.textContent).not.toContain("Run read check");
    expect(container.textContent).toContain("Controls are paused");
  }
);
it("suppresses duplicate clicks and reads durable evidence before showing a result", async () => {
  await render();
  let finish: (() => void) | undefined;
  respond = async (_path, init) => {
    if (init?.method === "POST") {
      await new Promise<void>((resolve) => {
        finish = resolve;
      });
      evidence.requests = [
        {
          id: "dck_saved",
          actorId: scope.userId,
          operationId: "session_actor",
          method: "GET",
          path: "/api/v1/workbench/actor",
          state: "completed",
          statusCode: 200,
          durationMs: 5,
          createdAt: evidence.asOf,
          completedAt: evidence.asOf,
        },
      ];
      evidence.usage.requests = 1;
      return Response.json({ check: evidence.requests[0], result: { safe: "read-result" } });
    }
    return Response.json(evidence);
  };
  await act(async () => {
    button("Run read check").click();
    button("Run read check").click();
  });
  expect(calls.filter((call) => call.init?.method === "POST")).toHaveLength(1);
  expect(container.textContent).not.toContain("read-result");
  await act(async () => finish?.());
  expect(calls.at(-1)?.init?.method).not.toBe("POST");
  expect(container.textContent).toContain("dck_saved");
  const receipt = [...container.querySelectorAll("p")].find((node) => node.textContent === "dck_saved");
  expect(receipt?.className).toContain("font-mono");
  expect(receipt?.className).toContain("text-sm");
  expect(receipt?.className).toContain("leading-6");
  expect(receipt?.className).not.toContain("text-xs");
  expect(container.textContent).toContain("read-result");
});
it("does not show mutation success when independent readback fails", async () => {
  await render();
  respond = async (_path, init) =>
    init?.method === "POST"
      ? Response.json({ result: "unconfirmed-result" })
      : Response.json({ error: "unavailable" }, { status: 503 });
  await act(async () => button("Run read check").click());
  expect(container.textContent).not.toContain("unconfirmed-result");
  expect(container.textContent).toContain("Controls are paused");
});
it.each(["tenantId", "workspaceId", "userId"] as const)(
  "clears records and pending credentials when %s changes",
  async (field) => {
    evidence.requests = [
      {
        id: "private-check",
        actorId: scope.userId,
        operationId: "session_actor",
        method: "GET",
        path: "/api/v1/workbench/actor",
        state: "completed",
        statusCode: 200,
        durationMs: 1,
        createdAt: evidence.asOf,
        completedAt: evidence.asOf,
      },
    ];
    await render();
    respond = () => new Promise(() => {});
    await render("playground", { ...scope, [field]: "changed" });
    expect(container.textContent).not.toContain("private-check");
    expect(container.textContent).not.toContain("Run read check");
  }
);
it("shows recorded counts and acknowledged delivery wording without claiming provider effects", async () => {
  evidence.usage = {
    ...evidence.usage,
    requests: 7,
    completed: 6,
    errors: 1,
    averageDurationMs: 25,
  };
  await render("usage");
  expect(container.textContent).toContain("25 ms");
  evidence.webhooks = [
    {
      id: "dwh_fixture",
      name: "Fixture receiver",
      url: "https://example.invalid/hook",
      eventType: "developer.check.completed",
      state: "paused",
      revision: 1,
      createdAt: evidence.asOf,
      updatedAt: evidence.asOf,
      signingConfigured: true,
    },
  ];
  evidence.deliveries = [
    {
      id: "ddl_fixture",
      eventId: "evt_fixture",
      endpointId: "dwh_fixture",
      payloadSha256: "abc123",
      state: "delivered",
      attempts: 1,
      createdAt: evidence.asOf,
      deliveredAt: evidence.asOf,
      receiptVerified: true,
      lastError: null,
    },
  ];
  await render("webhooks");
  await act(async () => button("Refresh saved activity").click());
  expect(container.textContent).toContain("Receiver acknowledgement verified");
  expect(container.textContent).toContain("does not prove a provider business effect");
  const receiver = [...container.querySelectorAll("p")].find((node) => node.textContent === "Fixture receiver");
  const receipt = [...container.querySelectorAll("p")].find((node) => node.textContent === "Receiver acknowledgement verified");
  expect(receiver?.className).toContain("text-sm");
  expect(receiver?.className).toContain("font-semibold");
  expect(receiver?.className).toContain("leading-6");
  expect(receipt?.className).toContain("text-sm");
  expect(receipt?.className).toContain("font-semibold");
  expect(receipt?.className).toContain("leading-6");
});
