/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthenticatedUserProvider } from "@/lib/hooks/use-authenticated-user";
import { ConnectorMarketplace } from "@/components/onboarding/connector-marketplace";
import { VercelConnectPanel } from "@/components/platform/vercel-setup/vercel-connect-panel";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("connection=connected") }));
vi.mock("@/lib/department-profile-bridge", () => ({ publishRoutedDepartmentProfile: vi.fn() }));

const identity = () => Response.json({
  authenticated: true,
  user: { userId: "private-user", tenantId: "private-tenant", workspaceId: "private-workspace", membershipRole: "member" },
});
const entries = [
  { name: "onboarding and agent marketplace", element: <ConnectorMarketplace returnTo="/\n/foreign.example/" /> },
  { name: "Vercel setup", element: <VercelConnectPanel /> },
];

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe.each(entries)("$name provider entry point", ({ element }) => {
  it("uses the verified identity and canonical registry, then sends only the provider key", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (url === "/api/auth/me") return identity();
      if (url === "/api/connect/providers") return Response.json({
        providers: [{ providerKey: "project_notes", name: "Project notes", status: "not_connected" }],
      });
      if (url === "/api/connect/authorize") return Response.json({ error: "provider_unavailable" }, { status: 503 });
      throw new Error(`Unexpected request: ${url}`);
    }));
    render(<AuthenticatedUserProvider>{element}</AuthenticatedUserProvider>);
    expect(screen.getByText("After provider authorization, you’ll return to Connections.")).toBeTruthy();
    fireEvent.click(await screen.findByRole("button", { name: "Connect Project notes" }));
    await screen.findByRole("alert");
    expect(calls.map(({ url }) => url)).toEqual(["/api/auth/me", "/api/connect/providers", "/api/connect/authorize"]);
    expect(calls[2].init).toMatchObject({ method: "POST", credentials: "same-origin" });
    expect(JSON.parse(String(calls[2].init?.body))).toEqual({ providerKey: "project_notes" });
    expect(document.body.textContent).not.toMatch(/Linear|Notion|spine-support-desk|private-user|private-tenant|private-workspace|foreign\.example/);
    expect(screen.queryByText("Provider authorized")).toBeNull();
    expect(screen.queryByText("Use host connection")).toBeNull();
  });

  it("shows authorization without claiming data sync and disconnects through the same owner-scoped API", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (url === "/api/auth/me") return identity();
      if (url === "/api/connect/providers") return Response.json({
        providers: [{ providerKey: "project_notes", name: "Project notes", status: "connected" }],
      });
      if (url === "/api/connect/disconnect") return Response.json({ status: "disabled", revoked: true });
      throw new Error(`Unexpected request: ${url}`);
    }));
    render(<AuthenticatedUserProvider>{element}</AuthenticatedUserProvider>);
    expect(await screen.findByText("Provider authorized; workspace sync not enabled yet.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Project notes" }));
    await waitFor(() => expect(screen.getByText("Disconnected")).toBeTruthy());
    expect(calls.map(({ url }) => url)).toEqual(["/api/auth/me", "/api/connect/providers", "/api/connect/disconnect"]);
    expect(JSON.parse(String(calls[2].init?.body))).toEqual({ providerKey: "project_notes" });
    expect(screen.queryByText("Provider authorized")).toBeNull();
  });

  it("does not probe any provider until workspace identity is verified", async () => {
    const fetcher = vi.fn(async (url: string) => {
      if (url === "/api/auth/me") return Response.json({ authenticated: false }, { status: 401 });
      throw new Error(`Unexpected request: ${url}`);
    });
    vi.stubGlobal("fetch", fetcher);
    render(<AuthenticatedUserProvider>{element}</AuthenticatedUserProvider>);
    expect(await screen.findByRole("link", { name: "Sign in to manage your connections." })).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher.mock.calls[0][0]).toBe("/api/auth/me");
  });
});
