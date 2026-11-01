// @vitest-environment jsdom
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NeonAuthRecovery, NeonAuthSignIn, NeonAuthVerifyEmail } from "./neon-auth-view";

const authMock = vi.hoisted(() => ({
  session: null as null | { data: { user: { id: string }; session: { token: string } } },
  replace: vi.fn(),
  push: vi.fn(),
  navigate: null as null | ((href: string) => void),
  viewPaths: null as null | Record<string, string>,
  signUpEmail: vi.fn(),
  verifyEmail: vi.fn(),
  sendVerificationOtp: vi.fn(),
}));

vi.mock("@/lib/auth/complete-session-navigation", () => ({ completeSessionNavigation: authMock.replace }));

vi.mock("next/navigation", () => {
  const router = { replace: authMock.replace, push: authMock.push };
  return { useRouter: () => router };
});
vi.mock("@neondatabase/neon-js/auth/react/ui", () => ({
  NeonAuthUIProvider: ({ children, navigate, viewPaths }: { children: React.ReactNode; navigate?: (href: string) => void; viewPaths?: Record<string, string> }) => {
    authMock.navigate = navigate || null;
    authMock.viewPaths = viewPaths || null;
    return <div>{children}</div>;
  },
  AuthView: ({ path }: { path?: string }) => <div>Neon auth {path}</div>,
  AccountView: () => <div>Account</div>,
}));
vi.mock("@/lib/auth/neon-client", () => {
  const client = { auth: {
    useSession: () => authMock.session,
    signOut: vi.fn(),
    signUp: { email: authMock.signUpEmail },
    emailOtp: { verifyEmail: authMock.verifyEmail, sendVerificationOtp: authMock.sendVerificationOtp },
  } };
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
  authMock.push.mockReset();
  authMock.navigate = null;
  authMock.viewPaths = null;
  authMock.signUpEmail.mockReset();
  authMock.verifyEmail.mockReset();
  authMock.sendVerificationOtp.mockReset();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Neon Auth sign-in", () => {
  it("supports password visibility without changing the password or submitting", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthSignIn mode="sign-up" />);
    const password = screen.getByLabelText("Password") as HTMLInputElement;
    fireEvent.change(password, { target: { value: "private-test-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password.type).toBe("text");
    expect(password.value).toBe("private-test-password");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password.type).toBe("password");
    expect(authMock.signUpEmail).not.toHaveBeenCalled();
  });
  it("focuses code entry, accepts a pasted code and prevents repeated resend requests", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.sendVerificationOtp.mockResolvedValue({ data: {}, error: null });
    render(<NeonAuthVerifyEmail email="test@example.com" />);
    const input = screen.getByLabelText("Verification code") as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    fireEvent.paste(input, { clipboardData: { getData: () => "123 456" } });
    expect(input.value).toBe("123456");
    fireEvent.click(screen.getByRole("button", { name: "Send a new code" }));
    await screen.findByText("A new verification code was sent.");
    expect((screen.getByRole("button", { name: /Send a new code in/ }) as HTMLButtonElement).disabled).toBe(true);
    expect(authMock.sendVerificationOtp).toHaveBeenCalledOnce();
  });
  it("fails closed when the Neon Auth URL is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "");
    render(<NeonAuthSignIn mode="sign-in" />);
    expect(screen.getByRole("alert").textContent).toContain("Sign-in is temporarily unavailable");
    expect(screen.queryByText("Neon auth sign-in")).toBeNull();
    expect(document.querySelector('[data-auth-provider="neon"]')).toBeNull();
  });

  it("renders the Neon Auth sign-in view when the public URL is set", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthSignIn next="/workspace" mode="sign-in" />);
    expect(screen.getByText("Neon auth sign-in")).toBeTruthy();
    expect(document.querySelectorAll('[data-auth-provider="neon"]')).toHaveLength(1);
  });

  it("keeps the requested workbench destination through email verification", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthSignIn next="/workspace/sales" mode="sign-in" />);
    act(() => authMock.navigate?.("/auth/email-verification?email=test%40example.com"));
    expect(authMock.push).toHaveBeenCalledWith("/auth/email-verification?email=test%40example.com&next=%2Fworkspace%2Fsales");
    act(() => authMock.navigate?.("/auth/sign-up"));
    expect(authMock.push).toHaveBeenCalledWith("/signup?next=%2Fworkspace%2Fsales");
    authMock.push.mockClear();
    act(() => authMock.navigate?.("/"));
    expect(authMock.push).not.toHaveBeenCalled();
  });

  it("provides recovery views and removes a reset token before returning to sign-in", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthRecovery mode="reset-password" next="/workspace/sales" />);
    expect(screen.getByText("Neon auth reset-password")).toBeTruthy();
    act(() => authMock.navigate?.("/auth/sign-in?token=single-use-secret"));
    expect(authMock.push).toHaveBeenCalledWith("/login?next=%2Fworkspace%2Fsales");
  });

  it("keeps a validated destination in the emailed reset callback", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthRecovery mode="forgot-password" next="/workspace/sales" />);
    expect(authMock.viewPaths?.RESET_PASSWORD).toBe("reset-password?next=%2Fworkspace%2Fsales");
    expect(screen.getByText("Neon auth forgot-password")).toBeTruthy();
  });

  it("explains a missing verification email without reporting a provider outage", () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    render(<NeonAuthVerifyEmail email="" />);
    expect(screen.getByRole("alert").textContent).toContain("return to sign-in");
    expect(screen.getByRole("alert").textContent).not.toContain("provider is not configured");
  });

  it("uses the submitted email for the OTP if the form changes during signup", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    let completeSignup!: (value: unknown) => void;
    authMock.signUpEmail.mockImplementation(() => new Promise((resolve) => { completeSignup = resolve; }));
    render(<NeonAuthSignIn mode="sign-up" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Test User" } });
    const email = screen.getByLabelText("Email") as HTMLInputElement;
    fireEvent.change(email, { target: { value: "original@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "strong-password-123" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(email.disabled).toBe(true);
    fireEvent.change(email, { target: { value: "different@example.com" } });
    await act(async () => completeSignup({ data: { user: { id: "person-1" }, token: null }, error: null }));
    expect(screen.getByText(/sent to original@example.com/)).toBeTruthy();
  });

  it("signs up with email, verifies the code, and opens the requested workspace", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.signUpEmail.mockResolvedValue({ data: { user: { id: "person-1" }, token: null }, error: null });
    authMock.verifyEmail.mockResolvedValue({ data: { status: true }, error: null });
    const request = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: "header.payload.signature" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ returnTo: "/workspace/sales" }) });
    vi.stubGlobal("fetch", request);

    render(<NeonAuthSignIn mode="sign-up" next="/workspace/sales" />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Test User" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "strong-password-123" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(screen.getByText(/We sent a verification code/)).toBeTruthy());
    expect(authMock.signUpEmail).toHaveBeenCalledWith({
      name: "Test User",
      email: "test@example.com",
      password: "strong-password-123",
    });
    fireEvent.change(screen.getByLabelText("Verification code"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify email and continue" }));

    await waitFor(() => expect(authMock.replace).toHaveBeenCalledWith("/workspace/sales"));
    expect(authMock.verifyEmail).toHaveBeenCalledWith({ email: "test@example.com", otp: "123456" });
    expect(request).toHaveBeenNthCalledWith(1, "https://auth.example.test/neondb/auth/token", expect.objectContaining({
      method: "GET", credentials: "include",
    }));
    expect(request).toHaveBeenNthCalledWith(2, "/api/auth/session", expect.objectContaining({
      method: "POST", credentials: "same-origin",
    }));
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
  it("offers only returned organizations and preserves the selected solution through session exchange", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.session = { data: { user: { id: "person-1" }, session: { token: "opaque" } } };
    const next = "/workspace/work/finance/dashboard?filter=mine#today";
    const request = vi.fn()
      .mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ error: "tenant_selection_required", tenants: [{ id: "tenant-a", name: "Organization A" }, { id: "tenant-b", name: "Organization B" }] }, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ token: "header.payload.renewed" }))
      .mockResolvedValueOnce(Response.json({ returnTo: next }));
    vi.stubGlobal("fetch", request);
    render(<NeonAuthSignIn next={next} mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Organization B" })).toBeTruthy());
    expect(authMock.replace).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Organization B" }));
    await waitFor(() => expect(authMock.replace).toHaveBeenCalledWith(next));
    expect(JSON.parse(request.mock.calls[3][1].body)).toEqual({ credential: "header.payload.renewed", returnTo: next, requestedTenantId: "tenant-b" });
  });

  it("keeps the user on the chooser when the selected membership is refused", async () => {
    vi.stubEnv("NEXT_PUBLIC_NEON_AUTH_URL", "https://auth.example.test/neondb/auth");
    authMock.session = { data: { user: { id: "person-1" }, session: { token: "opaque" } } };
    const request = vi.fn()
      .mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ error: "tenant_selection_required", tenants: [{ id: "tenant-a", name: "Organization A" }] }, { status: 409 }))
      .mockResolvedValueOnce(Response.json({ token: "header.payload.renewed" }))
      .mockResolvedValueOnce(Response.json({ error: "workspace_identity_rejected" }, { status: 403 }));
    vi.stubGlobal("fetch", request);
    render(<NeonAuthSignIn mode="sign-in" />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Organization A" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Organization A" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("workspace session could not be established"));
    expect(authMock.replace).not.toHaveBeenCalled();
  });

});
