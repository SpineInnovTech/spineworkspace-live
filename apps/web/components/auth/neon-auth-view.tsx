"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthView, AccountView, NeonAuthUIProvider } from "@neondatabase/neon-js/auth/react/ui";
import { completeSessionNavigation } from "@/lib/auth/complete-session-navigation";
import { getNeonAuthClient, neonAuthConfigured, neonAuthPublicUrl } from "@/lib/auth/neon-client";

type NeonAuthClient = NonNullable<ReturnType<typeof getNeonAuthClient>>;

type TenantChoice = { id: string; name: string };
class TenantSelectionRequired extends Error {
  constructor(readonly tenants: TenantChoice[]) { super("tenant_selection_required"); }
}

async function establishWorkspaceSession(next?: string, requestedTenantId?: string): Promise<string> {
  // The SDK's cached session token can be opaque. The JWT plugin returns the
  // signed credential that the platform session exchange verifies.
  const authUrl = neonAuthPublicUrl();
  if (!authUrl) throw new Error("identity_url_unavailable");
  const jwtResponse = await fetch(`${authUrl}/token`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });
  if (!jwtResponse.ok) throw new Error("identity_token_unavailable");
  const jwtBody = (await jwtResponse.json().catch(() => null)) as { token?: string } | null;
  const token = jwtBody?.token;
  if (!token || token.split(".").length !== 3) throw new Error("identity_token_unavailable");
  const response = await fetch("/api/auth/session", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ credential: token, returnTo: next, ...(requestedTenantId ? { requestedTenantId } : {}) }),
  });
  const body = (await response.json().catch(() => null)) as { returnTo?: string; error?: string; tenants?: TenantChoice[] } | null;
  if (response.status === 409 && body?.error === "tenant_selection_required" && Array.isArray(body.tenants)) {
    const tenants = body.tenants.filter((tenant) => tenant && typeof tenant.id === "string" && typeof tenant.name === "string");
    if (tenants.length) throw new TenantSelectionRequired(tenants);
  }
  if (!response.ok) throw new Error("workspace_session_unavailable");
  return body?.returnTo || next || "/workspace";
}

function TenantSelection({ tenants, pending, onSelect }: { tenants: TenantChoice[]; pending: boolean; onSelect: (id: string) => void }) {
  return <section aria-label="Choose organization" className="mt-4 space-y-3">
    <h2 className="font-semibold">Choose your organization</h2>
    <p className="text-sm text-muted-foreground">Continue in an organization you belong to.</p>
    {tenants.map((tenant) => <button key={tenant.id} type="button" disabled={pending}
      className="block w-full rounded-md border border-border px-3 py-2 text-left text-sm disabled:opacity-60"
      onClick={() => onSelect(tenant.id)}>{tenant.name}</button>)}
  </section>;
}

function Unavailable({ title, message = "The identity provider is not configured for this environment. No workspace session has been created." }: { title: string; message?: string }) {
  return (
    <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-5">
      <h1 className="font-semibold text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}

function BoundSessionBridge({
  client,
  next,
}: {
  client: NeonAuthClient;
  next?: string;
}) {
  const session = client.auth.useSession() as {
    data?: { user?: { id?: string } | null } | null;
  };
  const userId = session?.data?.user?.id;
  const started = useRef<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const [selecting, setSelecting] = useState(false);

  useEffect(() => {
    if (!userId || started.current === userId) return;
    started.current = userId;
    setFailed(false);
    setTenants([]);
    void (async () => {
      try {
        completeSessionNavigation(await establishWorkspaceSession(next));
      } catch (error) {
        if (error instanceof TenantSelectionRequired) setTenants(error.tenants);
        else { started.current = null; setFailed(true); }
      }
    })();
  }, [client, next, retry, userId]);

  async function selectTenant(id: string) {
    if (selecting) return;
    setSelecting(true); setFailed(false);
    try { completeSessionNavigation(await establishWorkspaceSession(next, id)); }
    catch (error) {
      if (error instanceof TenantSelectionRequired) setTenants(error.tenants);
      else setFailed(true);
    } finally { setSelecting(false); }
  }

  return <>
    {tenants.length ? <TenantSelection tenants={tenants} pending={selecting} onSelect={(id) => void selectTenant(id)} /> : null}
    {failed ? (
    <div role="alert" className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm">
      Signed in, but the workspace session could not be established.{" "}
      <button
        type="button"
        className="font-medium underline"
        onClick={() => { setFailed(false); started.current = null; setRetry((value) => value + 1); }}
      >
        Try again
      </button>
    </div>
  ) : null}
  </>;
}

function NeonEmailSignUp({ client, next, initialEmail = "" }: {
  client: NeonAuthClient;
  next?: string;
  initialEmail?: string;
}) {
  const [stage, setStage] = useState<"details" | "verify" | "workspace">(initialEmail ? "verify" : "details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);

  async function openWorkspace(requestedTenantId?: string) {
    try { completeSessionNavigation(await establishWorkspaceSession(next, requestedTenantId)); }
    catch (failure) {
      if (failure instanceof TenantSelectionRequired) setTenants(failure.tenants);
      else throw failure;
    }
  }

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    setNotice(null);
    let created = false;
    const signupEmail = email.trim();
    try {
      const result = await client.auth.signUp.email({
        name: name.trim(),
        email: signupEmail,
        password,
      });
      if (result.error) throw new Error("signup_rejected");
      created = true;
      // Keep verification tied to the account that received this code even if
      // the input changed while the signup request was in flight.
      setEmail(signupEmail);
      setPassword("");
      if (result.data?.token) {
        setStage("workspace");
        await openWorkspace();
      } else {
        setStage("verify");
        setNotice("We sent a verification code to your email.");
      }
    } catch {
      setError(created
        ? "Account created, but your workspace is unavailable. Try opening it again."
        : "Could not create your account. Check the details and try again.");
    } finally {
      setPending(false);
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    setNotice(null);
    let verified = false;
    try {
      const result = await client.auth.emailOtp.verifyEmail({ email: email.trim(), otp: code.trim() });
      if (result.error || !result.data?.status) throw new Error("verification_rejected");
      verified = true;
      setCode("");
      setStage("workspace");
      await openWorkspace();
    } catch {
      setError(verified
        ? "Email verified, but your workspace is unavailable. Try opening it again."
        : "That code could not be verified. Check the code or send a new one.");
    } finally {
      setPending(false);
    }
  }

  async function resendCode() {
    if (pending) return;
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await client.auth.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "email-verification",
      });
      if (result.error) throw new Error("resend_rejected");
      setNotice("A new verification code was sent.");
    } catch {
      setError("Could not send a new code yet. Try again shortly.");
    } finally {
      setPending(false);
    }
  }

  const fieldClass = "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm";
  return (
    <div className="space-y-4">
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      {notice ? <p role="status" className="text-sm text-muted-foreground">{notice}</p> : null}
      {stage === "details" ? (
        <form className="space-y-4" onSubmit={(event) => void signUp(event)}>
          <label className="block text-sm">Name
            <input className={fieldClass} autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="block text-sm">Email
            <input className={fieldClass} type="email" autoComplete="email" required disabled={pending} value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block text-sm">Password
            <input className={fieldClass} type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <button type="submit" disabled={pending} className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>
      ) : null}
      {stage === "verify" ? (
        <form className="space-y-4" onSubmit={(event) => void verify(event)}>
          <p className="text-sm text-muted-foreground">Enter the six-digit code sent to {email}.</p>
          <label className="block text-sm">Verification code
            <input className={fieldClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value)} />
          </label>
          <button type="submit" disabled={pending} className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
            {pending ? "Verifying…" : "Verify email and continue"}
          </button>
          <button type="button" disabled={pending} className="text-sm text-primary underline disabled:opacity-60" onClick={() => void resendCode()}>
            Send a new code
          </button>
        </form>
      ) : null}
      {stage === "workspace" && tenants.length ? <TenantSelection tenants={tenants} pending={pending} onSelect={(id) => {
        setPending(true); setError(null);
        void openWorkspace(id).catch(() => setError("That organization is unavailable. Try again or choose another organization.")).finally(() => setPending(false));
      }} /> : null}
      {stage === "workspace" && !tenants.length ? (
        <button type="button" disabled={pending} className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          onClick={() => { setPending(true); setError(null); void openWorkspace().catch(() => setError("Your workspace is unavailable. Try again.")).finally(() => setPending(false)); }}>
          {pending ? "Opening workspace…" : "Open workspace"}
        </button>
      ) : null}
    </div>
  );
}

function SessionBridge({ next }: { next?: string }) {
  const client = getNeonAuthClient();
  if (!client) return null;
  return <BoundSessionBridge client={client} next={next} />;
}

export function NeonAuthSignIn({ next, mode }: { next?: string; mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) {
    return <Unavailable title={mode === "sign-up" ? "Sign-up is temporarily unavailable" : "Sign-in is temporarily unavailable"} />;
  }
  if (mode === "sign-up") return <div data-auth-provider="neon"><NeonEmailSignUp client={client} next={next} /></div>;
  return (
    <div data-auth-provider="neon">
      <NeonAuthUIProvider
        authClient={client.auth}
        emailVerification={{ otp: true }}
        navigate={(href) => {
          const url = new URL(href, window.location.origin);
          if (url.origin !== window.location.origin) return;
          // The UI refetches the Neon session and then asks to navigate on
          // success. Wait for SessionBridge to establish the platform cookie.
          if (!url.pathname.startsWith("/auth/")) return;
          if (next) url.searchParams.set("next", next);
          if (url.pathname === "/auth/sign-up") url.pathname = "/signup";
          if (url.pathname === "/auth/sign-in") url.pathname = "/login";
          router.push(url.pathname + url.search + url.hash);
        }}
      >
        <AuthView path={mode} classNames={{
          base: "w-full border-0 bg-transparent p-0 shadow-none",
          header: "hidden",
          content: "p-0",
          footer: "hidden",
        }} />
        <SessionBridge next={next} />
      </NeonAuthUIProvider>
    </div>
  );
}

export function NeonAuthVerifyEmail({ email, next }: { email: string; next?: string }) {
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) return <Unavailable title="Email verification is temporarily unavailable" />;
  if (!email) return <Unavailable title="A verification email is required" message="Open the verification link from sign-in or return to sign-in and enter your email." />;
  return <NeonEmailSignUp client={client} next={next} initialEmail={email} />;
}

export function NeonAuthRecovery({ next, mode }: { next?: string; mode: "forgot-password" | "reset-password" }) {
  const router = useRouter();
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) return <Unavailable title="Password recovery is temporarily unavailable" />;
  // The pinned ForgotPasswordForm builds redirectTo from this view path.
  // Better Auth appends its reset token with URLSearchParams, retaining next.
  return (
    <NeonAuthUIProvider
      authClient={client.auth}
      baseURL={typeof window === "undefined" ? "" : window.location.origin}
      viewPaths={mode === "forgot-password" && next
        ? { RESET_PASSWORD: `reset-password?next=${encodeURIComponent(next)}` }
        : undefined}
      navigate={(href) => {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (next) url.searchParams.set("next", next);
        // A reset token is single use and must not be carried to the login page.
        if (url.pathname === "/auth/sign-in") {
          url.pathname = "/login";
          url.searchParams.delete("token");
        }
        if (url.pathname === "/auth/sign-up") url.pathname = "/signup";
        router.push(url.pathname + url.search + url.hash);
      }}
    >
      <AuthView path={mode} />
    </NeonAuthUIProvider>
  );
}

export function NeonAccountView() {
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) {
    return <Unavailable title="Account settings are temporarily unavailable" />;
  }
  return (
    <NeonAuthUIProvider authClient={client.auth}>
      <AccountView path="settings" />
    </NeonAuthUIProvider>
  );
}
