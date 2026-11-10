// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { PersonalIntakeReadback } from "./personal-intake-readback";
const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
let root: Root, container: HTMLDivElement, payload: ReturnType<typeof evidence>, status: number;
function evidence() {
  return {
    scope: "scope-a",
    data: {
      scope: { tenantId: "tenant-a", workspaceId: "workspace-a", actorId: "actor-a" },
      activations: [
        {
          id,
          grantId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          workId: "work-retained",
          companyId: "71021",
          portalId: "42",
          state: "verified",
          createdAt: "2026-11-10T12:00:00Z",
          updatedAt: "2026-11-10T12:00:00Z",
          receipt: {
            eventId: "a".repeat(64),
            eventHash: "b".repeat(64),
            canonicalId: "account-fixture",
            entityVersion: 1,
            projectionVersion: 1,
            committedAt: "2026-11-10T12:00:00.000Z",
          },
        },
      ],
    },
  };
}
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  payload = evidence();
  status = 200;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(payload, { status }))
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
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <PersonalIntakeReadback
          scope="scope-a"
          reference={{ activationId: id, workId: "work-retained" }}
        />
      </SWRConfig>
    )
  );
}
it("independently reads the same Work and receipt without any action request", async () => {
  await render();
  expect(container.textContent).toContain("Work work-retained");
  expect(container.textContent).toContain("Continuing the same Work");
  expect(fetch).toHaveBeenCalledWith(
    `/api/v1/personal-activation/${id}`,
    expect.objectContaining({ cache: "no-store" })
  );
  expect(vi.mocked(fetch).mock.calls.every(([, init]) => (init?.method ?? "GET") === "GET")).toBe(
    true
  );
});
it.each(["scope", "work", "activation", "receipt"])(
  "refuses mismatched %s evidence",
  async (field) => {
    if (field === "scope") payload.scope = "foreign-scope";
    if (field === "work") payload.data.activations[0].workId = "foreign-work";
    if (field === "activation")
      payload.data.activations[0].id = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    if (field === "receipt") payload.data.activations[0].receipt.entityVersion = 0;
    await render();
    expect(container.textContent).toContain("Work readback unavailable");
    expect(container.textContent).not.toContain("Continuing the same Work");
  }
);
it("hides previous proof after the current owner denies a refresh", async () => {
  await render();
  status = 403;
  await act(async () => container.querySelector("button")?.click());
  expect(container.textContent).toContain("Work readback unavailable");
  expect(container.textContent).not.toContain("Work work-retained");
  expect(container.textContent).not.toContain("account-fixture");
});
