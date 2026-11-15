// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig, type Cache } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { AccessGrantsEvidence } from "@spineworkspace/contracts";
import { boardScopeKey, type BoardScope } from "@/lib/board-scope";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { AccessGrants } from "./access-grants";
const scope: BoardScope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" },
  expected = {
    tenantId: scope.tenantId,
    workspaceId: scope.workspaceId,
    principalId: scope.userId,
  };
let root: Root,
  container: HTMLDivElement,
  cache: Cache<unknown>,
  data: AccessGrantsEvidence,
  respond: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  cache = new Map();
  data = {
    version: "access-grants.v1",
    kind: "continuity_consent",
    appliesTo: "organization",
    scope: expected,
    observedAt: "2026-11-10T12:00:00Z",
    truncated: false,
    records: [
      {
        id: "con_a",
        clientId: "client-a",
        host: "Private fixture host",
        scopes: ["continuity:human"],
        decision: "granted",
        createdAt: "2026-11-10T10:00:00Z",
        expiresAt: null,
        revokedAt: null,
        effective: true,
        currentDecisionId: "con_a",
        currentClientEffective: true,
      },
    ],
  };
  respond = async () => Response.json({ scope: boardScopeKey(scope), data });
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
async function render(next = scope) {
  await act(async () =>
    root.render(
      <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
        <BoardScopeProvider scope={next}>
          <AccessGrants />
        </BoardScopeProvider>
      </SWRConfig>
    )
  );
}
function button(text: string) {
  const value = [...container.querySelectorAll("button")].find((item) =>
    item.textContent?.includes(text)
  );
  if (!value) throw new Error(`Missing ${text}`);
  return value;
}
const ack = () =>
  Response.json({
    scope: boardScopeKey(scope),
    acknowledgement: { scope: expected, grantId: "con_a", revocationId: "con_revoked" },
  });
function revoked() {
  return {
    ...data.records[0],
    effective: false,
    revokedAt: "2026-11-10T13:00:00Z",
    currentClientEffective: false,
    currentDecisionId: "con_revoked",
  };
}
it("shows actual consent scope and does not claim provider or OAuth revocation", async () => {
  await render();
  expect(container.textContent).toContain("Organization-wide");
  expect(container.textContent).toContain("Private fixture host");
  expect(container.textContent).toContain("do not revoke MCP OAuth tokens");
  expect(button("Revoke continuity access").disabled).toBe(false);
});
it("confirms only after separate original-grant readback and refreshed current decision", async () => {
  await render();
  const calls: string[] = [];
  let submitted = false;
  respond = async (path, init) => {
    calls.push(`${init?.method || "GET"} ${path}`);
    if (init?.method === "POST") {
      submitted = true;
      return ack();
    }
    if (!submitted) return Response.json({ scope: boardScopeKey(scope), data });
    return Response.json({
      scope: boardScopeKey(scope),
      data: {
        ...data,
        records: [
          path.endsWith("/con_a")
            ? revoked()
            : { ...revoked(), id: "con_revoked", decision: "revoked" },
        ],
      },
    });
  };
  await act(async () => button("Revoke continuity access").click());
  await act(async () => button("Confirm continuity revocation").click());
  expect(calls).toEqual([
    "GET /api/v1/access-grants/con_a",
    "POST /api/v1/access-grants/con_a/revoke",
    "GET /api/v1/access-grants/con_a",
    "GET /api/v1/access-grants",
  ]);
  expect(container.textContent).toContain("Revocation confirmed");
  expect(container.textContent).not.toContain("Active continuity access");
});
it.each(["unavailable", "replacement", "wrong-record"])(
  "does not claim success when independent readback is %s",
  async (failure) => {
    await render();
    let submitted = false;
    respond = async (_path, init) => {
      if (init?.method === "POST") {
        submitted = true;
        return ack();
      }
      if (!submitted) return Response.json({ scope: boardScopeKey(scope), data });
      return failure === "unavailable"
        ? Response.json({}, { status: 503 })
        : Response.json({
            scope: boardScopeKey(scope),
            data: {
              ...data,
              records: [
                {
                  ...revoked(),
                  ...(failure === "replacement"
                    ? { currentClientEffective: true, currentDecisionId: "con_new" }
                    : { id: "con_other" }),
                },
              ],
            },
          });
    };
    await act(async () => button("Revoke continuity access").click());
    await act(async () => button("Confirm continuity revocation").click());
    expect(container.textContent).toContain("Revocation unconfirmed");
    expect(container.textContent).not.toContain("Private fixture host");
    expect(container.textContent).not.toContain("Revocation confirmed");
  }
);
it("retains the request key for retry after a lost acknowledgement and blocks double clicks", async () => {
  await render();
  const keys: string[] = [];
  respond = async (_path, init) => {
    if (init?.method === "POST") {
      keys.push(JSON.parse(String(init.body)).requestKey);
      return Response.json({}, { status: 503 });
    }
    return Response.json({ scope: boardScopeKey(scope), data });
  };
  await act(async () => button("Revoke continuity access").click());
  await act(async () => {
    button("Confirm continuity revocation").click();
    button("Confirm continuity revocation").click();
  });
  expect(keys).toHaveLength(1);
  await act(async () => button("Retry revocation confirmation").click());
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});
it.each([401, 403, 409, 503])(
  "hides previous records after current read HTTP%s",
  async (status) => {
    await render();
    respond = async () => Response.json({}, { status });
    await act(async () => button("Refresh consent").click());
    expect(container.textContent).toContain("Consent records unavailable");
    expect(container.textContent).not.toContain("Private fixture host");
  }
);
it.each(["tenantId", "workspaceId", "userId"] as const)(
  "hides previous data when %s changes",
  async (field) => {
    await render();
    respond = () => new Promise(() => {});
    await render({ ...scope, [field]: "other" });
    expect(container.textContent).not.toContain("Private fixture host");
  }
);
it("distinguishes verified empty records and expired access from failed reads", async () => {
  data.records[0].effective = false;
  await render();
  expect(container.textContent).toContain("Inactive or expired");
  expect(
    [...container.querySelectorAll("button")].some((item) =>
      item.textContent?.includes("Revoke continuity access")
    )
  ).toBe(false);
  data.records = [];
  await act(async () => button("Refresh consent").click());
  expect(container.textContent).toContain("No continuity consent decisions");
  expect(container.textContent).not.toContain("unavailable");
});

it("cancel closes the scope-impact review without any mutation", async () => {
  await render();
  const fetcher = vi.mocked(fetch);
  fetcher.mockClear();
  await act(async () => button("Revoke continuity access").click());
  expect(container.textContent).toContain("across this organization?");
  await act(async () => button("Cancel").click());
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
});
it("invalidates an open review when refreshed owner decision changes", async () => {
  await render();
  await act(async () => button("Revoke continuity access").click());
  data = {
    ...data,
    records: [{ ...data.records[0], id: "con_new", currentDecisionId: "con_new" }],
  };
  await act(async () => button("Refresh consent").click());
  expect(button("Confirm continuity revocation").disabled).toBe(true);
  expect(container.textContent).toContain("This consent decision changed");
});
it("reads current decision at confirmation and does not submit against a replaced grant", async () => {
  await render();
  await act(async () => button("Revoke continuity access").click());
  const calls: string[] = [];
  respond = async (_path, init) => {
    calls.push(init?.method || "GET");
    return Response.json({
      scope: boardScopeKey(scope),
      data: {
        ...data,
        records: [{ ...data.records[0], effective: false, currentDecisionId: "con_new" }],
      },
    });
  };
  await act(async () => button("Confirm continuity revocation").click());
  expect(calls).toEqual(["GET"]);
  expect(container.textContent).toContain("No revocation was sent");
  expect(container.textContent).not.toContain("Revocation confirmed");
});
it("workspace changes discard an open confirmation", async () => {
  await render();
  await act(async () => button("Revoke continuity access").click());
  respond = () => new Promise(() => {});
  await render({ ...scope, workspaceId: "other" });
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  expect(container.textContent).not.toContain("Private fixture host");
});
