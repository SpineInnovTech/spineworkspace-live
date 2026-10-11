// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DescopeSignIn } from "./descope-flow";
const mocks = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => mocks }));
vi.mock("@descope/nextjs-sdk", () => ({ Descope: () => null }));
vi.mock("@descope/nextjs-sdk/client", () => ({ useSession: () => ({ isAuthenticated: true, sessionToken: "test-credential" }), getSessionToken: () => "test-credential" }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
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
  render(<DescopeSignIn next="/workspace/my-work" />);
  const retry = await screen.findByRole("button", { name: /retry/i });
  expect(fetcher).toHaveBeenCalledTimes(1);
  fetcher.mockResolvedValueOnce(Response.json({ returnTo: "/workspace/my-work" }));
  fireEvent.click(retry);
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/workspace/my-work"));
  expect(fetcher).toHaveBeenCalledTimes(2);
});
