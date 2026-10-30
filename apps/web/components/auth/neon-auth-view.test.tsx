// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeonAuthSignIn } from "./neon-auth-view";

vi.mock("@neondatabase/neon-js/auth/react/ui", () => ({
  NeonAuthUIProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AuthView: ({ path }: { path?: string }) => <div>Neon auth {path}</div>,
  AccountView: () => <div>Account</div>,
}));
vi.mock("@neondatabase/neon-js/ui/css", () => ({}));
vi.mock("@/lib/auth/neon-client", () => ({
  neonAuthConfigured: () => Boolean(process.env.NEXT_PUBLIC_NEON_AUTH_URL),
  getNeonAuthClient: () =>
    process.env.NEXT_PUBLIC_NEON_AUTH_URL
      ? { auth: { useSession: () => ({ data: null }), signOut: vi.fn() } }
      : null,
}));

afterEach(() => {
  cleanup();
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
});
