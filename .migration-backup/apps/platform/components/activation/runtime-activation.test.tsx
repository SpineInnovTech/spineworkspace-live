// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { RuntimeActivation } from "./runtime-activation";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
let root: Root, container: HTMLDivElement;
let recovered: boolean, rejected: boolean;
let requests: { path: string; init?: RequestInit }[];
function run() {
  return {
    runId: "run-a",
    workspaceId: "workspace-a",
    sourceKind: "connection",
    sourceRef: "connection-a",
    status: recovered ? "failed" : "in_progress",
    currentStep: "hydration",
    updatedAt: "2026-11-10T10:00:00Z",
    planHash: null,
    configVersion: null,
    failure: recovered
      ? { code: "activation_step_interrupted", message: "Retry this interrupted step." }
      : null,
    coverage: null,
    nextAction: {
      kind: recovered ? "retry" : "none",
      stepId: "hydration",
      label: "Retry hydration",
    },
    steps: [
      {
        stepId: "hydration",
        label: "Hydration",
        status: recovered ? "failed" : "in_progress",
        attempt: 1,
        detail: null,
        evidence: [],
      },
    ],
  };
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  recovered = false;
  rejected = false;
  requests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init?: RequestInit) => {
      requests.push({ path, init });
      if (path.endsWith("/resume")) {
        if (rejected)
          return Response.json(
            { error: "activation_step_in_progress_or_changed" },
            { status: 409 }
          );
        recovered = true;
      }
      return Response.json(
        path.endsWith("/sources")
          ? { sources: [{ id: "connection-a", name: "Source A" }] }
          : path.endsWith("/runs")
            ? { runs: [run()] }
            : { run: run() }
      );
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(canManage = true, initialSource?: string) {
  await act(async () =>
    root.render(
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <RuntimeActivation
          scope="scope-a"
          workspaceId="workspace-a"
          runId="run-a"
          canManage={canManage}
          initialSource={initialSource}
        />
      </SWRConfig>
    )
  );
}
function button(text: string) {
  return [...container.querySelectorAll("button")].find((item) => item.textContent === text);
}
it("preselects only the eligible connection without starting a run", async () => {
  await render(true, "connection-a");
  expect(container.querySelector<HTMLSelectElement>("#activation-source")?.value).toBe("connection-a");
  expect(container.querySelector('a[href="/integrate/connections/connection-a"]')?.textContent).toBe("Open source connection");
  expect(requests.every((item) => item.init?.method === "GET")).toBe(true);
});

it("does not preselect an ineligible connection or start a run", async () => {
  await render(true, "connection-other");
  expect(container.querySelector<HTMLSelectElement>("#activation-source")?.value).toBe("");
  expect(container.textContent).toContain("The requested connection is not eligible");
  expect(button("Start run")?.disabled).toBe(true);
  expect(requests.every((item) => item.init?.method === "GET")).toBe(true);
});
it("recovers the same interrupted run before permitting an explicit step retry", async () => {
  await render();
  expect(button("Retry hydration")).toBeUndefined();
  await act(async () => button("Check interrupted step")?.click());
  expect(requests.filter((item) => item.init?.method === "POST")).toEqual([
    {
      path: "/api/v1/activation/runs/run-a/resume",
      init: expect.objectContaining({
        body: "{}",
        headers: { [BOARD_SCOPE_HEADER]: "scope-a", "content-type": "application/json" },
      }),
    },
  ]);
  expect(button("Retry hydration")).toBeTruthy();
  expect(container.textContent).toContain("Attempt 1");
  const step = [...container.querySelectorAll("li")].find((item) => item.textContent?.includes("Hydration"));
  const label = [...(step?.querySelectorAll("span") ?? [])].find((item) => item.textContent === "Hydration");
  expect(step?.className).toContain("rounded-lg");
  expect(step?.className).toContain("shadow-sm");
  expect(step?.className).toContain("bg-card");
  expect(label?.className).toContain("text-sm");
  expect(label?.className).toContain("font-semibold");
  expect(label?.className).toContain("leading-6");
  expect(requests.at(-1)?.init?.method).toBe("GET");
});
it("retains a live claim when the owner refuses early recovery", async () => {
  rejected = true;
  await render();
  await act(async () => button("Check interrupted step")?.click());
  expect(container.textContent).toContain("An operation is in progress");
  expect(button("Retry hydration")).toBeUndefined();
});
it("does not expose recovery mutations to workspace readers", async () => {
  await render(false);
  expect(button("Check interrupted step")).toBeUndefined();
  expect(requests.every((item) => item.init?.method === "GET")).toBe(true);
});
