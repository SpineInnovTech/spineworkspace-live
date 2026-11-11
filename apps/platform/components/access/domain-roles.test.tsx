// @vitest-environment jsdom
import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { DomainRoleCommand, DomainRolesEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { DomainRoles } from "./domain-roles";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" };
const expected = {
  tenantId: scope.tenantId,
  workspaceId: scope.workspaceId,
  principalId: scope.userId,
};
let root: Root,
  container: HTMLDivElement,
  data: DomainRolesEvidence,
  writes: DomainRoleCommand[],
  respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  writes = [];
  data = {
    version: "domain-roles.v1",
    appliesTo: "organization",
    scope: expected,
    observedAt: "2026-11-11T09:00:00Z",
    canManage: true,
    members: [
      { id: "member-a", principalId: "actor-a", name: "Administrator", membershipRole: "owner" },
    ],
    truncated: false,
    target: {
      id: "member-a",
      principalId: "actor-a",
      name: "Administrator",
      membershipRole: "owner",
      revision: "a".repeat(64),
    },
    domains: [
      {
        id: "sales",
        label: "Sales",
        role: "viewer",
        source: "membership",
        decisionId: null,
        changedAt: null,
        changedBy: null,
      },
    ],
  };
  respond = async (_path, init) => {
    if (init?.method === "PUT") {
      const command = JSON.parse(String(init.body)) as DomainRoleCommand;
      writes.push(command);
      data = {
        ...data,
        target: { ...data.target, revision: "b".repeat(64) },
        domains: [
          {
            ...data.domains[0],
            role: command.role,
            source: "explicit",
            decisionId: "decision-a",
            changedAt: data.observedAt,
            changedBy: expected.principalId,
          },
        ],
      };
      return Response.json({
        scope: boardScopeKey(scope),
        acknowledgement: {
          scope: expected,
          memberId: "member-a",
          domainId: command.domainId,
          role: command.role,
          decisionId: "decision-a",
        },
      });
    }
    return Response.json({ scope: boardScopeKey(scope), data });
  };
  vi.stubGlobal(
    "fetch",
    vi.fn((path: string, init?: RequestInit) => respond(path, init))
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
const render = async (next = scope) => {
  await act(async () =>
    root.render(
      <BoardScopeProvider scope={next}>
        <DomainRoles />
      </BoardScopeProvider>
    )
  );
};
const button = (name: string) => {
  const el = [...container.querySelectorAll("button")].find((item) => item.textContent === name);
  if (!el) throw new Error(`missing ${name}`);
  return el;
};
const click = async (name: string) => {
  await act(async () => button(name).click());
};
const choose = async (role = "contributor") => {
  await act(async () => {
    const select = container.querySelector(
      'select[aria-label="Access for Sales"]'
    ) as HTMLSelectElement;
    select.value = role;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
};
it("shows current owned access and explicit confirmation; cancel makes no mutation", async () => {
  await render();
  expect(container.textContent).toContain("Viewer");
  await choose();
  expect(container.querySelector('[role="dialog"]')?.textContent).toContain(
    "across this organization"
  );
  expect(writes).toHaveLength(0);
  await click("Cancel");
  expect(writes).toHaveLength(0);
});
it("confirms exact persisted decision only after fresh preflight and independent readback", async () => {
  await render();
  await choose();
  await click("Confirm domain change");
  expect(writes).toHaveLength(1);
  expect(writes[0]).toMatchObject({
    expectedRevision: "a".repeat(64),
    role: "contributor",
    domainId: "sales",
  });
  expect(container.textContent).toContain("A separate read confirmed");
  expect(vi.mocked(fetch).mock.calls.filter((call) => call[1]?.method !== "PUT")).toHaveLength(3);
});
it("a changed preflight cancels the reviewed command without a write", async () => {
  await render();
  await choose();
  data = { ...data, target: { ...data.target, revision: "b".repeat(64) } };
  await click("Confirm domain change");
  expect(writes).toHaveLength(0);
  expect(container.textContent).toContain("No update was sent");
});
it("clears previous access after denied refresh and refuses stale controls", async () => {
  await render();
  respond = async () => Response.json({}, { status: 403 });
  await click("Refresh domain access");
  expect(container.textContent).toContain("Domain access unavailable");
  expect(container.querySelector("table")).toBeNull();
});
it("clears confirmation and prior member data on workspace change", async () => {
  await render();
  await choose();
  respond = async () => Response.json({}, { status: 503 });
  await render({ ...scope, workspaceId: "workspace-b" });
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  expect(container.querySelector("table")).toBeNull();
});
it("does not offer controls for nonadministrator evidence", async () => {
  data.canManage = false;
  await render();
  expect(container.querySelector("select")).toBeNull();
  expect(container.textContent).toContain("Ask an organization administrator");
});
it("retains the same request after lost readback and never treats acknowledgement alone as success", async () => {
  const normal = respond;
  let fail = true;
  respond = async (path, init) => {
    if (writes.length && init?.method !== "PUT" && fail) return Response.json({}, { status: 503 });
    return normal(path, init);
  };
  await render();
  await choose();
  await click("Confirm domain change");
  expect(container.textContent).toContain("could not be confirmed");
  expect(container.textContent).not.toContain("A separate read confirmed");
  expect(container.querySelector("table")).toBeNull();
  fail = false;
  await click("Retry confirmation");
  expect(writes).toHaveLength(2);
  expect(writes[1]).toEqual(writes[0]);
  expect(container.textContent).toContain("A separate read confirmed");
});
it("does not confirm a different decision read back after acknowledgement", async () => {
  const normal = respond;
  respond = async (path, init) => {
    const reply = await normal(path, init);
    if (init?.method === "PUT") data.domains[0].decisionId = "changed-by-another-admin";
    return reply;
  };
  await render();
  await choose();
  await click("Confirm domain change");
  expect(container.textContent).toContain("could not be confirmed");
});
it("discards a pending response from the old workspace", async () => {
  let release!: (response: Response) => void;
  respond = () =>
    new Promise((resolve) => {
      release = resolve;
    });
  await render();
  const oldRelease = release;
  respond = async () => Response.json({}, { status: 403 });
  await render({ ...scope, workspaceId: "workspace-b" });
  await act(async () => oldRelease(Response.json({ scope: boardScopeKey(scope), data })));
  expect(container.querySelector("table")).toBeNull();
});

it("loads current access after development Strict Mode repeats its effect", async () => {
  await act(async () =>
    root.render(
      <StrictMode>
        <BoardScopeProvider scope={scope}>
          <DomainRoles />
        </BoardScopeProvider>
      </StrictMode>
    )
  );
  expect(container.querySelector('select[aria-label="Access for Sales"]')).not.toBeNull();
  expect(button("Refresh domain access").disabled).toBe(false);
});

it("Twin read-only mode shows current own evidence without offering administrator mutations", async () => {
  await act(async () =>
    root.render(
      <BoardScopeProvider scope={scope}>
        <DomainRoles readOnly />
      </BoardScopeProvider>
    )
  );
  expect(container.textContent).toContain("Your current organization-wide domain access");
  expect(container.querySelector("table")).not.toBeNull();
  expect(container.querySelector("select")).toBeNull();
  expect(writes).toHaveLength(0);
});
