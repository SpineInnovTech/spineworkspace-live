// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { boardScopeKey } from "@/lib/board-scope";
import { ApiKeysPanel } from "./api-keys-panel";
const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", userId: "actor-a" },
  expected = {
    tenantId: scope.tenantId,
    workspaceId: scope.workspaceId,
    principalId: scope.userId,
  },
  id = `key_${"a".repeat(64)}`,
  secret = `spk_${"a".repeat(64)}.${"b".repeat(64)}`;
const record = {
  id,
  name: "Fixture reader",
  prefix: `spk_${"a".repeat(12)}`,
  permissions: ["workspace:read"],
  createdBy: scope.userId,
  createdAt: "2026-11-11T00:00:00Z",
  expiresAt: "2026-11-18T00:00:00Z",
  revokedAt: null as string | null,
  lastUsedAt: null,
  revision: 1,
  effective: true,
  status: "active",
  audit: { issued: "audit-issued", revoked: null as string | null },
};
let root: Root,
  container: HTMLDivElement,
  records: (typeof record)[],
  respond: (path: string, init?: RequestInit) => Promise<Response>;
const wrap = (data: unknown) => Response.json({ scope: boardScopeKey(scope), data });
const inventory = () => ({
  version: "api-keys.v1",
  scope: expected,
  observedAt: "2026-11-11T00:00:00Z",
  truncated: false,
  records,
});
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  if (typeof globalThis.localStorage?.length !== "number") {
    vi.stubGlobal("localStorage", createMemoryStorage());
  }
  if (typeof globalThis.sessionStorage?.length !== "number") {
    vi.stubGlobal("sessionStorage", createMemoryStorage());
  }
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  records = [];
  respond = async () => wrap(inventory());
  vi.stubGlobal(
    "fetch",
    vi.fn((path: string, init?: RequestInit) => respond(path, init))
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.useRealTimers();
  container.remove();
  vi.unstubAllGlobals();
});
async function render(next = scope) {
  await act(async () =>
    root.render(
      <BoardScopeProvider scope={next}>
        <ApiKeysPanel />
      </BoardScopeProvider>
    )
  );
}
function button(label: string) {
  const result = [...container.querySelectorAll("button")].find(
    (element) => element.textContent === label
  );
  if (!result) throw new Error(`Missing button ${label}`);
  return result;
}
async function fill() {
  const input = container.querySelector("input")!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
      input,
      "Fixture reader"
    );
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
async function submit() {
  await fill();
  await act(async () =>
    container
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
}
it("renders truthful empty/loading/denial states without pretending keys exist", async () => {
  await render();
  expect(container.textContent).toContain("No API keys have been issued");
  expect(container.textContent).toContain("Server-to-server");
  const form = container.querySelector("form");
  expect(form?.className).toContain("rounded-lg");
  expect(form?.className).toContain("bg-card");
  expect(form?.className).not.toContain("bg-muted");
  respond = async () => Response.json({ error: "unavailable" }, { status: 503 });
  await act(async () => button("Refresh key status").click());
  expect(container.querySelector('[role="alert"]')).not.toBeNull();
  expect(container.querySelector("form")).toBeNull();
});
it("displays a new secret only after separate detail and list readback, then clears it permanently", async () => {
  await render();
  const calls: string[] = [];
  respond = async (path, init) => {
    calls.push(`${init?.method ?? "GET"} ${path}`);
    if (init?.method === "POST") {
      records = [{ ...record }];
      return wrap({ scope: expected, record, secret, replayed: false });
    }
    return wrap(inventory());
  };
  await submit();
  expect(calls).toEqual(["POST /api/v1/keys", `GET /api/v1/keys/${id}`, "GET /api/v1/keys"]);
  expect(container.textContent).toContain(secret);
  const shown = container.querySelector('[aria-label="New API key"]');
  expect(shown?.className).toContain("rounded-lg");
  expect(shown?.className).toContain("bg-card");
  expect(shown?.className).toContain("border-primary");
  expect(shown?.className).toContain("p-4");
  expect(shown?.className).not.toContain("rounded-md");
  const list = container.querySelector("ul");
  expect(list?.className).toContain("rounded-lg");
  expect(list?.className).toContain("bg-card");
  expect(list?.className).toContain("border-border");
  expect(list?.className).not.toContain("rounded-md");
  expect(localStorage.length).toBe(0);
  expect(sessionStorage.length).toBe(0);
  await act(async () => button("I saved the key").click());
  expect(container.textContent).not.toContain(secret);
  await act(async () => button("Refresh key status").click());
  expect(container.textContent).not.toContain(secret);
});
it("does not expose secret if independent owner readback disagrees", async () => {
  await render();
  respond = async (_path, init) =>
    init?.method === "POST"
      ? wrap({ scope: expected, record, secret, replayed: false })
      : wrap(inventory());
  await submit();
  expect(container.textContent).not.toContain(secret);
  expect(container.querySelector('[role="alert"]')?.textContent).toContain("not confirmed");
});
it("recovers issuance replay with clear no-secret status", async () => {
  await render();
  respond = async (_path, init) => {
    records = [{ ...record }];
    return init?.method === "POST"
      ? wrap({ scope: expected, record, secret: null, replayed: true })
      : wrap(inventory());
  };
  await submit();
  expect(container.textContent).toContain("secret cannot be recovered");
  expect(container.querySelector('[aria-label="New API key"]')).toBeNull();
});
it("requires explicit revoke review and confirms only after separate revoked readback", async () => {
  records = [{ ...record }];
  await render();
  const calls: string[] = [];
  respond = async (path, init) => {
    calls.push(`${init?.method ?? "GET"} ${path}`);
    if (init?.method === "DELETE")
      records = [
        {
          ...record,
          status: "revoked",
          effective: false,
          revision: 2,
          revokedAt: "2026-11-11T01:00:00Z",
          audit: { issued: "audit-issued", revoked: "audit-revoked" },
        },
      ];
    return wrap(inventory());
  };
  await act(async () => button("Revoke Fixture reader").click());
  expect(calls).toHaveLength(0);
  await act(async () => button("Confirm revocation").click());
  expect(calls).toEqual([
    `GET /api/v1/keys/${id}`,
    `DELETE /api/v1/keys/${id}`,
    `GET /api/v1/keys/${id}`,
    "GET /api/v1/keys",
  ]);
  expect(container.textContent).toContain("Revocation independently verified");
});
it("does not confirm a revoke when readback still shows active", async () => {
  records = [{ ...record }];
  await render();
  await act(async () => button("Revoke Fixture reader").click());
  await act(async () => button("Confirm revocation").click());
  expect(container.textContent).not.toContain("Revocation independently verified");
  expect(container.querySelector('[role="alert"]')?.textContent).toContain("unconfirmed");
});
it("scope switch discards one-time secret and old inventory", async () => {
  await render();
  respond = async (_path, init) => {
    records = [{ ...record }];
    return init?.method === "POST"
      ? wrap({ scope: expected, record, secret, replayed: false })
      : wrap(inventory());
  };
  await submit();
  expect(container.textContent).toContain(secret);
  await render({ ...scope, workspaceId: "other" });
  expect(container.textContent).not.toContain(secret);
  expect(container.querySelector("form")).toBeNull();
});
it("refresh discards an earlier revocation review before accepting new inventory", async () => {
  records = [{ ...record }];
  await render();
  await act(async () => button("Revoke Fixture reader").click());
  expect(container.querySelector('[aria-label="Review key revocation"]')).not.toBeNull();
  await act(async () => button("Refresh key status").click());
  expect(container.querySelector('[aria-label="Review key revocation"]')).toBeNull();
});
it("hides stale issuance inventory after an uncertain write until refreshed", async () => {
  records = [{ ...record }];
  await render();
  respond = async () => {
    throw new Error("Lost issuance response");
  };
  await submit();
  expect(container.querySelector("form")).toBeNull();
  expect(container.querySelector("ul")).toBeNull();
  expect(container.querySelector('[aria-label="New API key"]')).toBeNull();
});
it("recovers a lost DELETE response through exact readback without repeating the mutation", async () => {
  records = [{ ...record }];
  await render();
  let deletes = 0;
  respond = async (_path, init) => {
    if (init?.method === "DELETE") {
      deletes += 1;
      records = [
        {
          ...record,
          status: "revoked",
          effective: false,
          revision: 2,
          revokedAt: "2026-11-11T01:00:00Z",
          audit: { issued: record.audit.issued, revoked: "audit-revoked" },
        },
      ];
      throw new Error("Lost DELETE response");
    }
    return wrap(inventory());
  };
  await act(async () => button("Revoke Fixture reader").click());
  await act(async () => button("Confirm revocation").click());
  expect(container.querySelector("form")).toBeNull();
  expect(container.querySelector("ul")).toBeNull();
  expect(container.querySelector('[aria-label="Review key revocation"]')).toBeNull();
  await act(async () => button("Refresh key status").click());
  expect(container.textContent).toContain("Revocation independently verified");
  expect(deletes).toBe(1);
});
it("recognizes a concurrently revoked exact key before checking the stale review revision", async () => {
  records = [{ ...record }];
  await render();
  await act(async () => button("Revoke Fixture reader").click());
  records = [
    {
      ...record,
      status: "revoked",
      effective: false,
      revision: 2,
      revokedAt: "2026-11-11T01:00:00Z",
      audit: { issued: record.audit.issued, revoked: "audit-revoked" },
    },
  ];
  await act(async () => button("Confirm revocation").click());
  expect(container.textContent).toContain("Revocation independently verified");
  expect(vi.mocked(fetch).mock.calls.some(([, init]) => init?.method === "DELETE")).toBe(false);
});
it.each(["mutation", "detail"])(
  "bounds a stalled %s request even with a caller cancellation signal",
  async (phase) => {
    await render();
    vi.useFakeTimers();
    respond = async (_path, init) => {
      if (phase === "detail" && init?.method === "POST") {
        records = [{ ...record }];
        return wrap({ scope: expected, record, secret, replayed: false });
      }
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason), { once: true });
      });
    };
    await submit();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("timed out");
    expect(container.querySelector("form")).toBeNull();
    expect(button("Refresh key status").disabled).toBe(false);
  }
);
