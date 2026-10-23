// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DescopeSignIn } from "./descope-flow";
const mocks = vi.hoisted(() => ({ replace: vi.fn(), session: { isAuthenticated: true, sessionToken: "test-credential" }, flow: {} as { redirectUrl?: string; onError?: (event: CustomEvent) => void }, mounts: 0 }));
vi.mock("next/navigation", () => ({ useRouter: () => mocks }));
vi.mock("@descope/nextjs-sdk", () => ({ Descope: (props: typeof mocks.flow) => { mocks.flow = props; React.useEffect(() => { mocks.mounts++; }, []); return <button onClick={() => props.onError?.(new CustomEvent("error", { detail: { errorCode: "E062004", errorDescription: "private provider payload" } }))}>Provider failure</button>; } }));
vi.mock("@descope/nextjs-sdk/client", () => ({ useSession: () => mocks.session, getSessionToken: () => "test-credential" }));
beforeEach(() => { mocks.session.isAuthenticated = true; mocks.session.sessionToken = "test-credential"; mocks.mounts = 0; mocks.flow = {}; window.history.replaceState(null, "", "/login"); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("pins the identity redirect to this sign-in host and preserves the safe destination", async () => {
  mocks.session.isAuthenticated = false; mocks.session.sessionToken = "";
  render(<DescopeSignIn next="/work?scope=personal&filter=a&filter=b" />);
  await waitFor(() => expect(mocks.flow.redirectUrl).toBe(window.location.origin + "/login?next=%2Fwork%3Fscope%3Dpersonal%26filter%3Da%26filter%3Db"));
});
it("allows a failed flow to restart without exposing provider payloads", async () => {
  mocks.session.isAuthenticated = false; mocks.session.sessionToken = "";
  const transport = vi.fn(); vi.stubGlobal("fetch", transport);
  render(<DescopeSignIn next="/work" />);
  fireEvent.click(await screen.findByRole("button", { name: "Provider failure" }));
  expect(document.body.textContent).not.toContain("private provider payload");
  const retry = await screen.findByRole("button", { name: "Try sign-in again" });
  fireEvent.click(retry);
  await waitFor(() => expect(mocks.mounts).toBe(2));
  expect(transport).not.toHaveBeenCalled();
});
it("keeps signup on this host and rejects an external return destination", async () => {
  mocks.session.isAuthenticated = false; mocks.session.sessionToken = "";
  window.history.replaceState(null, "", "/signup?code=private-code&state=private-state");
  render(<DescopeSignIn next="https://untrusted.example/" />);
  await waitFor(() => expect(mocks.flow.redirectUrl).toBe(window.location.origin + "/signup?next=%2Fhome"));
});
it("stops automatic exchange after tenant selection is required", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ error: "tenant_selection_required" }, { status: 409 })).mockImplementation(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn />);
  await waitFor(() => expect(screen.getByText(/select an authorized workspace/i)).toBeTruthy());
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it("retries a temporary failure only when requested", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ error: "workspace_unavailable" }, { status: 503 })).mockImplementation(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetcher);
  render(<DescopeSignIn next="/work" />);
  const retry = await screen.findByRole("button", { name: /retry/i });
  expect(fetcher).toHaveBeenCalledTimes(1);
  fetcher.mockResolvedValueOnce(Response.json({ returnTo: "/work" }));
  fireEvent.click(retry);
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/work"));
  expect(fetcher).toHaveBeenCalledTimes(2);
});
