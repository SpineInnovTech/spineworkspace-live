// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { PersonalActivation } from "./personal-activation";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import type { PersonalActivation as Activation } from "@spineworkspace/contracts";
let root: Root,
  container: HTMLDivElement,
  activation: Activation,
  fail: boolean,
  requests: { path: string; init?: RequestInit }[];
const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  grantId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  requests = [];
  fail = false;
  activation = {
    id,
    grantId,
    companyId: "71021",
    portalId: "42",
    workId: "work-retained",
    state: "pending",
    createdAt: "2026-11-10T12:00:00Z",
    updatedAt: "2026-11-10T12:00:00Z",
    receipt: null,
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (path: string, init?: RequestInit) => {
      requests.push({ path, init });
      if (fail) return Response.json({ error: "personal_activation_unavailable" }, { status: 503 });
      if (path.includes("hubspot-company-grants"))
        return Response.json({ grants: [{ grantId, companyId: "71021" }] });
      if (path.endsWith("/intake")) activation = { ...activation, state: "queued" };
      return Response.json({
        scope: "scope-a",
        data: {
          scope: { tenantId: "tenant-a", workspaceId: "workspace-a", actorId: "actor-a" },
          activations: [activation],
        },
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
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        <PersonalActivation
          scope="scope-a"
          initialWorkId="work-retained"
          initialGrantId={grantId}
        />
      </SWRConfig>
    )
  );
}
function button(text: string) {
  const result = [...container.querySelectorAll("button")].find(
    (item) => item.textContent === text
  );
  if (!result) throw new Error(`missing ${text}`);
  return result;
}
it("shows the personal boundary and retains the exact Work when inspecting a run", async () => {
  await render();
  await act(async () => button("Inspect intake").click());
  expect(container.textContent).toContain("Your connection stays private");
  expect(container.textContent).toContain("Canonical persistence is not yet verified");
  expect(
    container.querySelector(
      `a[href="${TWIN_HOME_ROUTE}?workId=work-retained&personalActivationId=${id}"]`
    )
  ).toBeTruthy();
});
it("reads back intake independently and never labels queued data verified", async () => {
  await render();
  await act(async () => button("Inspect intake").click());
  await act(async () => button("Import or retry this company").click());
  const index = requests.findIndex((item) => item.init?.method === "POST");
  expect(requests[index].path).toBe(`/api/v1/personal-activation/${id}/intake`);
  expect(requests[index + 1].path).toBe(`/api/v1/personal-activation/${id}`);
  expect(requests[index + 1].init?.method).toBe("GET");
  expect(container.textContent).toContain("Intake queued");
  expect(container.textContent).not.toContain("Canonical receipt verified");
});
it("renders canonical proof and resumes the same Work without executing an update", async () => {
  activation = {
    ...activation,
    state: "verified",
    receipt: {
      eventId: "a".repeat(64),
      eventHash: "b".repeat(64),
      canonicalId: "account-fixture",
      entityVersion: 2,
      projectionVersion: 2,
      committedAt: "2026-11-10T12:00:00.000Z",
    },
  };
  await render();
  await act(async () => button("Inspect intake").click());
  expect(container.textContent).toContain("Canonical receipt verified");
  expect(container.textContent).toContain("canonical version 2");
  expect(requests.every((item) => (item.init?.method ?? "GET") === "GET")).toBe(true);
});
it("hides previous evidence after failed refresh", async () => {
  await render();
  await act(async () => button("Inspect intake").click());
  fail = true;
  await act(async () => button("Refresh personal runs").click());
  expect(container.textContent).not.toContain("Work work-retained");
  expect(container.textContent).not.toContain("Open Twin in the Workbench");
  expect(container.textContent).toContain("Personal activation unavailable");
});
