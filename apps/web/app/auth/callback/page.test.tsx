// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AuthCallbackPage from "./page";

const mock = vi.hoisted(() => ({
  searchParams: new URLSearchParams("redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations"),
  completeSessionNavigation: vi.fn(),
  getSession: vi.fn(async () => null),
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
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/auth/callback");
});

describe("AuthCallbackPage", () => {
  it("recovers the active Neon Auth session JWT when the callback URL carries no #token and completes full navigation", async () => {
    window.history.replaceState({}, "", "/auth/callback?redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");
    mock.searchParams = new URLSearchParams("redirectTo=%2Fauth%2Fplatform%3Ftarget%3Dintegrations");

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ token: "hdr.payload.sig" }, { status: 200 }))
      .mockResolvedValueOnce(
        Response.json({ returnTo: "/auth/platform?target=integrations" }, { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<AuthCallbackPage />);

    await waitFor(() => {
      expect(mock.completeSessionNavigation).toHaveBeenCalledWith("/auth/platform?target=integrations");
    });

    expect(mock.getSession).toHaveBeenCalledWith({});
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://auth.example.test/neondb/auth/token",
      expect.objectContaining({ method: "GET", credentials: "include" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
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

  it("reports an error when neither URL token nor Neon Auth JWT is present", async () => {
    window.history.replaceState({}, "", "/auth/callback");
    mock.searchParams = new URLSearchParams();
    mock.neonUrl = null;

    render(<AuthCallbackPage />);

    await waitFor(() => {
      expect(screen.getByText(/did not carry a usable session credential/i)).toBeTruthy();
    });
    expect(mock.completeSessionNavigation).not.toHaveBeenCalled();
  });
});
