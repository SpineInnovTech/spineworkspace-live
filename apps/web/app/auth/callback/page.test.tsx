// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthCallbackPage from "./page";

const mock = vi.hoisted(() => ({
  searchParams: new URLSearchParams("redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations"),
  completeSessionNavigation: vi.fn(),
  getSession: vi.fn<() => Promise<{ data?: { session?: { token?: string } | null } | null } | null>>(async () => null),
  neonUrl: "https://auth.example.test/neondb/auth" as string | null,
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => mock.searchParams,
}));

vi.mock("@/lib/auth/complete-session-navigation", () => ({
  completeSessionNavigation: mock.completeSessionNavigation,
}));

vi.mock("@/lib/auth/neon-client", () => ({
  neonAuthPublicUrl: () => mock.neonUrl,
  getNeonAuthClient: () => ({ auth: { getSession: mock.getSession } }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mock.getSession.mockResolvedValue(null);
  mock.neonUrl = "https://auth.example.test/neondb/auth";
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/auth/callback");
});

describe("AuthCallbackPage", () => {
  it("recovers signed JWT directly from getSession() set-auth-jwt when cross-origin /token cookies are blocked", async () => {
    window.history.replaceState({}, "", "/auth/callback?redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");
    mock.searchParams = new URLSearchParams("redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");
    mock.getSession.mockResolvedValueOnce({ data: { session: { token: "hdr.payload.sig" } } });

    const fetchMock = vi.fn().mockResolvedValueOnce(
      Response.json({ returnTo: "/auth/platform?target=integrations" }, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthCallbackPage />);

    await waitFor(() => {
      expect(mock.completeSessionNavigation).toHaveBeenCalledWith("/auth/platform?target=integrations");
    });

    expect(mock.getSession).toHaveBeenCalledWith({ query: {} });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/auth/session",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        body: JSON.stringify({
          credential: "hdr.payload.sig",
          returnTo: "/auth/platform?target=integrations",
        }),
      }),
    );
  });

  it("recovers the active Neon Auth session JWT via /token fallback and renders org selection on 409", async () => {
    window.history.replaceState({}, "", "/auth/callback?redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");
    mock.searchParams = new URLSearchParams("redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");
    mock.getSession.mockResolvedValueOnce({ data: { session: { token: "opaque-session-token" } } });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ token: "hdr.payload.sig" }, { status: 200 }))
      .mockResolvedValueOnce(
        Response.json(
          {
            error: "tenant_selection_required",
            tenants: [
              { id: "org-1", name: "Spine Org" },
              { id: "org-2", name: "Sandbox Org" },
            ],
          },
          { status: 409 },
        ),
      )
      .mockResolvedValueOnce(
        Response.json({ returnTo: "/auth/platform?target=integrations" }, { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthCallbackPage />);

    const orgButton = await screen.findByRole("button", { name: "Spine Org" });
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://auth.example.test/neondb/auth/token",
      expect.objectContaining({
        method: "GET",
        credentials: "include",
        headers: { Authorization: "Bearer opaque-session-token" },
      }),
    );

    fireEvent.click(orgButton);

    await waitFor(() => {
      expect(mock.completeSessionNavigation).toHaveBeenCalledWith("/auth/platform?target=integrations");
    });
    expect(JSON.parse(fetchMock.mock.calls[2][1].body as string)).toEqual({
      credential: "hdr.payload.sig",
      returnTo: "/auth/platform?target=integrations",
      requestedTenantId: "org-1",
    });
  });

  it("reports an error when neither URL token, Neon Auth JWT, nor active Gateway session is present", async () => {
    window.history.replaceState({}, "", "/auth/callback");
    mock.searchParams = new URLSearchParams();
    mock.neonUrl = null;
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ authenticated: false }, { status: 200 })));

    render(<AuthCallbackPage />);

    await waitFor(() => {
      expect(screen.getByText(/did not carry a usable session credential/i)).toBeTruthy();
    });
    expect(mock.completeSessionNavigation).not.toHaveBeenCalled();
  });
});
