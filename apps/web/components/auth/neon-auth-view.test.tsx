// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeonAuthSignIn } from "./neon-auth-view";

const authMock = vi.hoisted(() => ({
  session: null as null | { data: { user: { id: string }; session: { token: string } } },
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => {
  const router = { replace: authMock.replace };
  return { useRouter: () => router };
});
vi.mock("@neondatabase/neon-js/auth/react/ui", () => ({
  NeonAuthUIProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AuthView: ({ path }: { path?: string }) => <div>Neon auth {path}</div>,
  AccountView: () => <div>Account</div>,
}));
vi.mock("@neondatabase/neon-js/ui/css", () => ({}));
vi.mock("@/lib/auth/neon-client", () => {
  const client = { auth: { useSession: () => authMock.session, signOut: vi.fn() } };
  return {
    neonAuthConfigured: () => Boolean(process.env.NEXT_PUBLIC_NEON_AUTH_URL),
    neonAuthPublicUrl: () => process.env.NEXT_PUBLIC_NEON_AUTH_URL || null,
    getNeonAuthClient: () => process.env.NEXT_PUBLIC_NEON_AUTH_URL ? client : null,
  };
});

afterEach(() => {
  cleanup();
  authMock.session = null;
  authMock.replace.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Neon Auth sign-in", () => {
  it("fails closed when the Neon Auth URL is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "");
    render(<NeonAuthSignIn mode="sign-in" />);
    expect(screen.getByRole("alert").textContent).toContain("Sign-in is temporarily unavailable");
    expect(screen.queryByText("Neon auth sign-in")).toBeNull();
  });

  it("renders the Neon Auth sign-in view when the public URL is set", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthSignIn next="/workspace" mode="sign-in" />);
    expect(screen.getByText("Neon auth sign-in")).toBeTruthy();
  });

  it("exchanges a signed JWT when the Better Auth session ID is opaque", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.session = { data: { user: { id: "person-1" }, session: { token: "opaque-session-id" } } };
    const request = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: "header.payload.signature" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ returnTo: "/workspace/my-work" }) });
    vi.stubGlobal("fetch", request);

    render(<NeonAuthSignIn next="/workspace" mode="sign-in" />);

    await waitFor(() => expect(authMock.replace).toHaveBeenCalledWith("/workspace/my-work"));
    expect(request).toHaveBeenNthCalledWith(1, "https://auth.example.test/neondb/auth/token", expect.objectContaining({
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }));
    expect(request).toHaveBeenNthCalledWith(2, "/api/auth/session", expect.objectContaining({
      method: "POST",
      credentials: "same-origin",
    }));
    expect(JSON.parse(request.mock.calls[1][1].body as string)).toEqual({
      credential: "header.payload.signature",
      returnTo: "/workspace",
    });
  });

  it("keeps the workspace session closed and offers retry when no JWT is available", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.session = { data: { user: { id: "person-1" }, session: { token: "opaque-session-id" } } };
    const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ token: null }) });
    vi.stubGlobal("fetch", request);

    render(<NeonAuthSignIn mode="sign-in" />);

    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("workspace session could not be established"));
    expect(request).toHaveBeenCalledOnce();
    expect(authMock.replace).not.toHaveBeenCalled();
  });
});
