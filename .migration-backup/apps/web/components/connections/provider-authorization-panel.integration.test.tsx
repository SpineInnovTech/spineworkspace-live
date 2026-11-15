/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthenticatedUserProvider } from "@/lib/hooks/use-authenticated-user";
import { ProviderAuthorizationPanel } from "./provider-authorization-panel";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("connection=connected") }));
vi.mock("@/lib/department-profile-bridge", () => ({ publishRoutedDepartmentProfile: vi.fn() }));

const identity = (suffix: string) => Response.json({
  authenticated: true,
  user: { userId: `user-${suffix}`, tenantId: `tenant-${suffix}`, workspaceId: `workspace-${suffix}`, membershipRole: "member" },
});
beforeEach(() => vi.clearAllMocks());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("provider panel with the real identity provider", () => {
  it("waits for the verified identity API before fetching live connection status after a callback", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      calls.push(url);
      if (url === "/api/auth/me") return identity("a");
      if (url === "/api/connect/providers") return Response.json({ providers: [{ providerKey: "notion", name: "Notion", status: "authorization_required" }] });
      throw new Error("Unexpected request");
    }));
    render(<AuthenticatedUserProvider><ProviderAuthorizationPanel /></AuthenticatedUserProvider>);
    expect(await screen.findByText("Authorization required")).toBeTruthy();
    expect(calls).toEqual(["/api/auth/me", "/api/connect/providers"]);
    expect(screen.queryByText("Provider authorized")).toBeNull();
    expect(document.body.textContent).not.toMatch(/user-a|tenant-a|workspace-a/);
  });

  it("refreshes identity and discards old authorization navigation after another tab switches accounts", async () => {
    let current = "a";
    let finishAuthorization!: (response: Response) => void;
    let authorizationSignal: AbortSignal | undefined;
    const navigate = vi.fn();
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(url);
      if (url === "/api/auth/me") return identity(current);
      if (url === "/api/connect/providers") return Response.json({ providers: [{ providerKey: "notion", name: "Notion", status: current === "a" ? "not_connected" : "disabled" }] });
      if (url === "/api/connect/authorize") {
        authorizationSignal = init?.signal ?? undefined;
        return new Promise<Response>((resolve) => { finishAuthorization = resolve; });
      }
      throw new Error("Unexpected request");
    }));
    render(<AuthenticatedUserProvider><ProviderAuthorizationPanel navigateToAuthorization={navigate} /></AuthenticatedUserProvider>);
    fireEvent.click(await screen.findByRole("button", { name: "Connect Notion" }));
    await screen.findByText("Authorizing");
    current = "b";
    fireEvent.focus(window);
    await screen.findByText("Disconnected");
    await act(async () => finishAuthorization(Response.json({ status: "authorization_required", authorizationUrl: "https://vercel.com/connect/authorize?state=old-account" })));
    await waitFor(() => expect(authorizationSignal?.aborted).toBe(true));
    expect(navigate).not.toHaveBeenCalled();
    expect(calls).toEqual(["/api/auth/me", "/api/connect/providers", "/api/connect/authorize", "/api/auth/me", "/api/connect/providers"]);
  });
});
