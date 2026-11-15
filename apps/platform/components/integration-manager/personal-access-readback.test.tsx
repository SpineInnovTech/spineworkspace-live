// @vitest-environment jsdom
import { act, createElement, Fragment, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PersonalProviderAccounts, usePersonalProviderAccounts } from "./personal-provider-accounts";
import { PersonalHubSpotCompanyGrants } from "./personal-hubspot-company-grants";

vi.mock("@spineworkspace/design-system/primitives", () => ({
  Button: ({ variant: _variant, size: _size, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: string; size?: string }) => createElement("button", props),
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
  Panel: ({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) => createElement("section", null, title, actions, children),
  StatusPill: ({ children }: { children: ReactNode }) => createElement("span", null, children),
}));
vi.mock("./personal-hubspot-company-work", () => ({ PersonalHubSpotCompanyWork: () => null }));

const id = "11111111-1111-4111-8111-111111111111";
const account = { id, providerId: "github", name: "GitHub", version: 1, enabled: true, updatedAt: "2026-11-10T12:00:00Z", state: "authorized", connectionScope: "personal", authorizationOnly: true };
const grant = { grantId: id, companyId: "71021", portalId: "42", allowUpdate: false };
let root: Root;
let container: HTMLDivElement;
let wrote: boolean;
let commit: boolean;
let readFails: boolean;
let calls: { method: string; path: string }[];

beforeEach(() => {
  wrote = false; commit = true; readFails = false; calls = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div"); document.body.append(container); root = createRoot(container);
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input), method = init?.method ?? "GET";
    calls.push({ method, path });
    if (method === "POST") { wrote = true; return Response.json({ ok: true }); }
    if (wrote && readFails) return Response.json({ error: "Denied" }, { status: 403 });
    if (path.endsWith("/providers")) return Response.json({ accounts: [wrote && commit ? { ...account, enabled: false, state: "disabled", version: 2 } : account] });
    if (path.endsWith("/status")) return Response.json({ grant: { ...grant, state: wrote && commit ? "revoked" : "active", revokedAt: wrote && commit ? "2026-11-10T12:00:00Z" : null } });
    if (path.endsWith("/hubspot-company-grants")) return Response.json({ grants: wrote ? [] : [grant] });
    throw new Error("Unexpected fixture path");
  }));
});
afterEach(async () => { await act(async () => root.unmount()); container.remove(); vi.unstubAllGlobals(); });
function SharedAccountObserver() {
  const accounts = usePersonalProviderAccounts("fixture-workspace", true);
  return createElement("span", { "data-testid": "shared-account" }, accounts.data?.accounts.some(item => item.enabled && item.state === "authorized") ? "authorized" : "unconfirmed");
}
async function render(kind: "provider" | "company") {
  await act(async () => root.render(createElement(SWRConfig, { value: { provider: () => new Map(), dedupingInterval: 0 } },
    kind === "provider" ? createElement(Fragment, null, createElement(PersonalProviderAccounts, { scope: "fixture-workspace", canConnect: true, onSelect: vi.fn() }), createElement(SharedAccountObserver))
      : createElement(PersonalHubSpotCompanyGrants, { scope: "fixture-workspace", authorized: true }))));
}
async function click(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((item) => item.textContent === label);
  expect(button, label).toBeDefined();
  await act(async () => button!.click());
}

it("requires review then an independent disabled account read before confirming removal", async () => {
  await render("provider"); await click("Remove Spine access");
  expect(wrote).toBe(false);
  await click("Cancel removal"); expect(wrote).toBe(false);
  await click("Remove Spine access"); await click("Confirm removal");
  expect(container.textContent).toContain("removed and independently confirmed");
  expect(calls.slice(-2).map((call) => call.method)).toEqual(["POST", "GET"]);
});

it("does not confirm removal from an acknowledged write followed by unchanged authority", async () => {
  commit = false;
  await render("provider"); await click("Remove Spine access"); await click("Confirm removal");
  expect(container.textContent).toContain("Removal has not been independently confirmed");
  expect(container.textContent).not.toContain("Provider authorization confirmed");
  expect(container.textContent).not.toContain("removed and independently confirmed");
});

it("hides stale provider authorization when the removal readback is denied", async () => {
  readFails = true;
  await render("provider");
  expect(container.querySelector('[data-testid="shared-account"]')?.textContent).toBe("authorized");
  await click("Remove Spine access"); await click("Confirm removal");
  expect(container.querySelector('[data-testid="shared-account"]')?.textContent).toBe("unconfirmed");
  expect(container.textContent).not.toContain("Provider authorization confirmed");
  expect(container.textContent).not.toContain("removed and independently confirmed");
});

it("checks the exact persisted company revocation receipt before announcing success", async () => {
  await render("company");
  const title = [...container.querySelectorAll("p")].find((node) => node.textContent === "Company 71021");
  expect(title?.className).toContain("text-sm");
  expect(title?.className).toContain("font-semibold");
  expect(title?.className).toContain("leading-6");
  await click("Review revocation"); expect(wrote).toBe(false);
  await click("Revoke company grant");
  expect(calls.some((call) => call.method === "GET" && call.path.endsWith(`/${id}/status`))).toBe(true);
  expect(container.textContent).toContain("Company grant revoked.");
});

it("does not infer company revocation merely from an empty active grant list", async () => {
  commit = false;
  await render("company"); await click("Review revocation"); await click("Revoke company grant");
  expect(container.textContent).toContain("could not be independently confirmed");
  expect(container.textContent).not.toContain("Company grant revoked.");
  expect(container.textContent).not.toContain("Company 71021");
});

it("does not claim company revocation when session expiry prevents receipt readback", async () => {
  readFails = true;
  await render("company"); await click("Review revocation"); await click("Revoke company grant");
  expect(container.textContent).toContain("could not be independently confirmed");
  expect(container.textContent).not.toContain("Company grant revoked.");
});
