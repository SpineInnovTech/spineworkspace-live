// @vitest-environment jsdom
import { webcrypto } from "node:crypto";
import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import type { WorkspaceTwinPlan } from "@spineworkspace/contracts";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { boardScopeKey } from "@/lib/board-scope";
import { twinProposalId } from "@/lib/workspace-twin";
import { WorkspaceTwinHome } from "./workspace-twin-home";
const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" },
  owner = { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId };
let root: Root,
  container: HTMLDivElement,
  plans: Map<string, WorkspaceTwinPlan>,
  writes: Record<string, unknown>[],
  calls: string[],
  status: number,
  failRead: boolean;
const signals = {
  version: "workspace-twin-signals.v1",
  scope: owner,
  source: "canonical_admission",
  observedAt: "2026-11-11T10:00:00Z",
  inferencePerformed: false,
  truncated: false,
  signals: [
    {
      id: "receipt",
      entityId: "account-a",
      label: "Admitted fixture account",
      entityType: "Account",
      version: 1,
      admittedAt: "2026-11-11T09:00:00Z",
      evidenceRef: `intake:${"a".repeat(64)}`,
    },
  ],
};
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("crypto", webcrypto);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  plans = new Map();
  writes = [];
  calls = [];
  status = 200;
  failRead = false;
  window.history.replaceState(
    {},
    "",
    "/intelligence/twin?workId=original-work&planId=xpl_original"
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init?: RequestInit) => {
      const path = input.replace("/api/v1/workspace-twin/", "");
      calls.push(path);
      if (status !== 200) return Response.json({}, { status });
      const envelope = (data: unknown) => Response.json({ scope: boardScopeKey(scope), data });
      if (path === "signals") return envelope(signals);
      if (path === "ask") {
        writes.push(JSON.parse(String(init?.body)));
        return envelope({
          version: "workspace-twin-answer.v1",
          scope: owner,
          response: "Fixture actual answer",
          citations: [],
          canonicalAuthority: false,
        });
      }
      if (path === "assign") {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        writes.push(body);
        const id = await twinProposalId(owner, String(body.request_key));
        const plan: WorkspaceTwinPlan = {
          version: "workspace-twin-plan.v1",
          scope: owner,
          planId: id,
          policyRevision: 1,
          createdAt: "2026-11-11T10:00:00Z",
          proposal: {
            type: "read_only_plan",
            text: "Fixture proposed steps",
            executionAuthorized: false,
            canonicalAuthority: false,
          },
        };
        plans.set(id, plan);
        return envelope(plan);
      }
      if (path.startsWith("plans/")) {
        if (failRead) {
          failRead = false;
          return Response.json({}, { status: 503 });
        }
        const plan = plans.get(path.slice(6));
        return plan ? envelope(plan) : Response.json({}, { status: 404 });
      }
      return Response.json({}, { status: 404 });
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render(next = scope, initialPlanId?: string) {
  await act(async () =>
    root.render(
      <StrictMode>
        <BoardScopeProvider scope={next}>
          <WorkspaceTwinHome
            links={[]}
            authorityPanel={<p>Access evidence</p>}
            canUseRuntime
            initialPlanId={initialPlanId}
          />
        </BoardScopeProvider>
      </StrictMode>
    )
  );
}
async function objective(value = "Review this fixture company") {
  await act(async () => {
    const input = container.querySelector("textarea")!;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(
      input,
      value
    );
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
async function click(label: string) {
  await act(async () => {
    const button = [...container.querySelectorAll("button")].find(
      (element) => element.textContent === label
    );
    expect(button).toBeDefined();
    button!.click();
  });
}
it("loads actual admitted record references in StrictMode without fabricated history", async () => {
  await render();
  expect(container.textContent).toContain("Admitted fixture account");
  expect(container.textContent).not.toContain("Recent runs");
  expect(writes).toHaveLength(0);
});
it("asks with only the selected canonical reference and shows no saved or executed Work claim", async () => {
  await render();
  await objective();
  await act(async () => {
    const select = container.querySelector("select")!;
    select.value = "account-a";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await click("Ask Twin");
  expect(writes).toEqual([{ query: "Review this fixture company", entity_id: "account-a" }]);
  expect(container.textContent).toContain("Fixture actual answer");
  expect(container.textContent).toContain("not saved as a Work item");
});
it("confirms a saved proposal only after independent readback and preserves existing Work return identity", async () => {
  await render();
  await objective();
  await click("Prepare saved proposal");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  expect(calls.filter((path) => path.startsWith("plans/"))).toHaveLength(1);
  expect(container.textContent).toContain("Proposal saved and independently verified");
  const url = new URL(window.location.href);
  expect(url.searchParams.get("workId")).toBe("original-work");
  expect(url.searchParams.get("planId")).toBe("xpl_original");
  const id = url.searchParams.get("twinProposalId")!;
  expect(plans.has(id)).toBe(true);
  writes = [];
  await render(scope, id);
  expect(container.textContent).toContain("Saved proposal independently read");
  expect(writes).toHaveLength(0);
});
it("a lost independent readback keeps the same request and retries its saved read without another inference request", async () => {
  await render();
  await objective();
  failRead = true;
  await click("Prepare saved proposal");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  expect(container.textContent).not.toContain("Fixture proposed steps");
  expect(container.textContent).toContain("No completed result was confirmed");
  expect(writes).toHaveLength(1);
  await click("Check or retry same proposal");
  expect(writes).toHaveLength(1);
  expect(container.textContent).toContain("Proposal saved and independently verified");
});
it("denied refresh removes previous answers and record choices", async () => {
  await render();
  await objective();
  await click("Ask Twin");
  status = 403;
  await click("Refresh evidence");
  expect(container.textContent).not.toContain("Fixture actual answer");
  expect(container.textContent).not.toContain("Admitted fixture account");
  expect(container.textContent).toContain("current access does not permit");
});
it("workspace changes clear old content and reject responses for the previous workspace", async () => {
  await render();
  await objective();
  await click("Ask Twin");
  await render({ ...scope, workspaceId: "other" });
  expect(container.textContent).not.toContain("Fixture actual answer");
  expect(container.textContent).not.toContain("Admitted fixture account");
  expect(container.querySelector("textarea")?.value).toBe("");
  expect(container.textContent).toContain("Current evidence is unavailable");
});
it("invalid saved proposal links perform no plan request or mutation", async () => {
  await act(async () =>
    root.render(
      <BoardScopeProvider scope={scope}>
        <WorkspaceTwinHome links={[]} authorityPanel={null} canUseRuntime invalidPlan />
      </BoardScopeProvider>
    )
  );
  expect(container.textContent).toContain("proposal link is invalid");
  expect(calls.every((path) => path === "signals")).toBe(true);
  expect(writes).toHaveLength(0);
});

it("can independently reopen a saved proposal when current admission browsing is unavailable", async () => {
  await render();
  await objective();
  await click("Prepare saved proposal");
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
  const id = [...plans.keys()][0];
  const previous = vi.mocked(fetch).getMockImplementation()!;
  vi.mocked(fetch).mockImplementation(async (input, init) =>
    String(input).endsWith("/signals") ? Response.json({}, { status: 503 }) : previous(input, init)
  );
  await render(scope, id);
  expect(container.textContent).toContain(
    "Saved proposal independently read. Business evidence is currently unavailable"
  );
  expect(container.textContent).toContain("Fixture proposed steps");
  expect(container.textContent).not.toContain("Admitted fixture account");
  expect(writes).toHaveLength(1);
});
