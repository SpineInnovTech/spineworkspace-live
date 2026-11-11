// @vitest-environment jsdom
import { webcrypto } from "node:crypto";
import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { personalMemoryRecordId, type PersonalMemoryRecord } from "@spineworkspace/contracts";
import { boardScopeKey } from "@/lib/board-scope";
import { PersonalContinuityPanel } from "./personal-continuity-panel";
const owner = {
    tenantId: "tenant-a",
    workspaceId: "workspace-a",
    principalId: "actor-a",
  },
  scope = boardScopeKey({ ...owner, userId: owner.principalId }),
  key = "a".repeat(64);
let root: Root,
  container: HTMLDivElement,
  records: Map<string, PersonalMemoryRecord>,
  calls: Array<{
    path: string;
    method: string;
    body: Record<string, string> | null;
  }>,
  status: number,
  loseSave: boolean,
  loseDelete: boolean,
  failDetail: boolean;
const envelope = (data: unknown) => Response.json({ scope, data });
const evidence = (rows: PersonalMemoryRecord[]) => ({
  version: "personal-continuity.v1",
  scope: owner,
  observedAt: new Date().toISOString(),
  contextKey: key,
  records: rows,
  truncated: false,
  canonicalAuthority: false,
});
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("crypto", webcrypto);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  records = new Map();
  calls = [];
  status = 200;
  loseSave = false;
  loseDelete = false;
  failDetail = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init: RequestInit) => {
      const method = init.method ?? "GET",
        body = init.body ? JSON.parse(String(init.body)) : null;
      calls.push({ path, method, body });
      if (status !== 200) return Response.json({}, { status });
      if (path.endsWith("/context"))
        return envelope({
          version: "personal-context.v1",
          scope: owner,
          contextKey: key,
          observedAt: new Date().toISOString(),
        });
      if (path.endsWith("workspace-twin/ask"))
        return envelope({
          version: "workspace-twin-answer.v1",
          scope: owner,
          response: "Continue your own thought",
          citations: [`personal-continuity:${body.personal_memory_id}`],
          canonicalAuthority: false,
        });
      const id = path.split("/").at(-1)!,
        detail = id.startsWith("pmr_");
      if (method === "GET") {
        if (failDetail && detail) return Response.json({}, { status: 503 });
        return detail
          ? records.has(id)
            ? envelope(evidence([records.get(id)!]))
            : Response.json({}, { status: 404 })
          : envelope(evidence([...records.values()].filter((r) => r.state === "active")));
      }
      const recordId = detail ? id : await personalMemoryRecordId(owner, body.requestKey);
      if (method === "POST" && !records.has(recordId))
        records.set(recordId, {
          id: recordId,
          threadId: body.threadId,
          parentRecordId: body.parentRecordId ?? null,
          authorship: "human",
          source: "explicit_user_note",
          origin: {
            contextKey: key,
            route: "/workspace/personal/continuity",
            threadProvenance: "user_supplied_correlation",
          },
          state: "active",
          title: body.title,
          content: body.content,
          createdAt: new Date().toISOString(),
          deletedAt: null,
        });
      if (method === "DELETE") {
        const row = records.get(recordId)!;
        records.set(recordId, {
          ...row,
          state: "deleted",
          title: null,
          content: null,
          deletedAt: row.deletedAt ?? new Date().toISOString(),
        });
      }
      if (method === "POST" && loseSave) {
        loseSave = false;
        throw new Error("lost ack");
      }
      if (method === "DELETE" && loseDelete) {
        loseDelete = false;
        throw new Error("lost ack");
      }
      return envelope({
        version: "personal-continuity-command.v1",
        scope: owner,
        commandId: `pmc_${recordId.slice(4)}`,
        recordId,
        operation: method === "POST" ? "save" : "delete",
      });
    })
  );
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});
async function render() {
  await act(async () =>
    root.render(
      <StrictMode>
        <PersonalContinuityPanel scope={scope} />
      </StrictMode>
    )
  );
}
async function click(text: string) {
  await act(async () => {
    const button = [...container.querySelectorAll("button")].find(
      (element) => element.textContent === text
    );
    expect(button).toBeDefined();
    button!.click();
  });
  for (let attempt = 0; attempt < 200; attempt++) {
    const select = [...container.querySelectorAll("button")].find(
      (button) => button.textContent === "Select Personal"
    );
    if (!select?.disabled) return;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  }
  throw new Error("Personal request did not settle");
}
async function enter(label: string, value: string) {
  await act(async () => {
    const input = container.querySelector(`[aria-label="${label}"]`)!;
    Object.getOwnPropertyDescriptor(
      input.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    )!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
async function save() {
  await enter("Note title", "My next thought");
  await enter("Your personal note", "Finish my draft tomorrow");
  await click("Save my note");
}
it("uses explicit Personal selection, confirmed human save, reload and exact-id Twin resume", async () => {
  await render();
  expect(calls).toHaveLength(0);
  await click("Select Personal");
  await save();
  expect(container.textContent).toContain("Saved note independently confirmed");
  const record = [...records.values()][0];
  expect(calls.some((c) => c.method === "GET" && c.path.endsWith(record.id))).toBe(true);
  await act(async () => root.unmount());
  root = createRoot(container);
  await render();
  await click("Refresh Personal notes");
  await click("My next thought");
  await enter("Continue with Twin", "Where did I stop?");
  await click("Resume in Twin");
  expect(calls.find((c) => c.path.endsWith("workspace-twin/ask"))?.body).toEqual({
    query: "Where did I stop?",
    personal_memory_id: record.id,
  });
  expect(container.textContent).toContain("Continue your own thought");
  expect(container.textContent).toContain("AI response — not saved");
  expect(records.size).toBe(1);
  expect(container.textContent).toContain(record.threadId);
});
it("never presents save acknowledgement as confirmation if independent GET fails", async () => {
  await render();
  await click("Select Personal");
  failDetail = true;
  await save();
  expect(container.textContent).not.toContain("Saved note independently confirmed");
  expect(container.textContent).not.toContain("Finish my draft tomorrow");
  expect(container.textContent).toContain("Retry confirmation");
  failDetail = false;
  await click("Retry confirmation");
  expect(container.textContent).toContain("Saved note independently confirmed");
  expect(records.size).toBe(1);
  const writes = calls.filter((c) => c.method === "POST" && c.path.endsWith("personal-continuity"));
  expect(writes[0].body).toEqual(writes[1].body);
});
it("recovers committed save with lost acknowledgement using original immutable request", async () => {
  await render();
  await click("Select Personal");
  loseSave = true;
  await save();
  expect(container.textContent).toContain("unconfirmed");
  await click("Retry confirmation");
  expect(records.size).toBe(1);
  expect(container.textContent).toContain("Saved note independently confirmed");
});
it("reviews/cancels without mutation, then independently confirms content erasure after lost DELETE", async () => {
  await render();
  await click("Select Personal");
  await save();
  await click("Forget selected note");
  expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  await click("Cancel");
  expect(calls.filter((c) => c.method === "DELETE")).toHaveLength(0);
  await click("Forget selected note");
  loseDelete = true;
  await click("Confirm forget");
  expect(container.textContent).not.toContain("Deletion independently confirmed");
  expect(container.textContent).not.toContain("Finish my draft tomorrow");
  await click("Retry confirmation");
  expect(container.textContent).toContain("Deletion independently confirmed");
  expect([...records.values()][0].content).toBeNull();
  const deletes = calls.filter((c) => c.method === "DELETE");
  expect(deletes[0].body).toEqual(deletes[1].body);
});
it("hides stale content and resumed answers when current owner access expires", async () => {
  await render();
  await click("Select Personal");
  await save();
  await enter("Continue with Twin", "Resume");
  await click("Resume in Twin");
  status = 403;
  await click("Refresh Personal notes");
  expect(container.textContent).not.toContain("Finish my draft tomorrow");
  expect(container.textContent).not.toContain("Continue your own thought");
  expect(container.textContent).toContain("Sign in again");
});

it("exports only an independently reread selected note and denies stale export after revocation", async () => {
  const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const create = vi.fn(() => "blob:fixture");
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: create });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  try {
    await render();
    await click("Select Personal");
    await save();
    const before = calls.length;
    await click("Export selected note");
    expect(calls.slice(before).some((c) => c.method === "GET" && c.path.includes("pmr_"))).toBe(
      true
    );
    expect(download).toHaveBeenCalledOnce();
    expect(container.textContent).toContain("not a full account export");
    status = 403;
    await click("Export selected note");
    expect(download).toHaveBeenCalledOnce();
    expect(container.textContent).not.toContain("Finish my draft tomorrow");
  } finally {
    download.mockRestore();
  }
});
