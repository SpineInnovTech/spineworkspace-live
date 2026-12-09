"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AuthView, AccountView, NeonAuthUIProvider } from "@neondatabase/auth/react/ui";
import { completeSessionNavigation } from "@/lib/auth/complete-session-navigation";
import { withSessionMutation } from "@/lib/auth/session-mutation";
import { signupErrorMessage } from "@/lib/auth/signup-error";
import { getNeonAuthClient, neonAuthConfigured, neonAuthPublicUrl } from "@/lib/auth/neon-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, MailCheck } from "lucide-react";

export type SignupStage = "details" | "verify" | "workspace";
type SocialProvider = "google" | "microsoft";

type NeonAuthClient = NonNullable<ReturnType<typeof getNeonAuthClient>>;

function socialErrorMessage(error: unknown): string {
  const code =
    error && typeof error === "object" && "code" in error && typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "";
  if (code === "PROVIDER_NOT_FOUND") {
    return "This social sign-in provider isn't enabled yet. Use email sign-in or ask your administrator to configure it in One Auth.";
  }
  if (code === "INVALID_ORIGIN") {
    return "This address isn't authorized for social sign-in yet. Ask your administrator to add it to One Auth trusted domains.";
  }
  return "Social sign-in could not be started. Try again or continue with email.";
}

function isSafeSocialUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  } catch {
    return false;
  }
}

function SocialAuthButtons({
  client,
  next,
  disabled = false,
}: {
  client: NeonAuthClient;
  next?: string;
  disabled?: boolean;
}) {
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSocial(provider: SocialProvider) {
    if (disabled || pendingProvider) return;
    setPendingProvider(provider);
    setError(null);
    try {
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
      const callback = new URL("/login", window.location.origin);
      if (safeNext) callback.searchParams.set("next", safeNext);
      const errorCallback = new URL("/login", window.location.origin);
      errorCallback.searchParams.set("auth_error", "social_sign_in_failed");
      if (safeNext) errorCallback.searchParams.set("next", safeNext);

      const result = await client.auth.signIn.social({
        provider,
        callbackURL: callback.toString(),
        errorCallbackURL: errorCallback.toString(),
      });
      if (result?.error) {
        setError(socialErrorMessage(result.error));
        setPendingProvider(null);
        return;
      }
      const redirectUrl = (result?.data as { url?: unknown } | null)?.url;
      if (redirectUrl !== undefined) {
        if (isSafeSocialUrl(redirectUrl)) {
          window.location.assign(redirectUrl);
          return;
        }
        setError("Social sign-in returned an invalid redirect. Try again or continue with email.");
        setPendingProvider(null);
        return;
      }
      setPendingProvider(null);
    } catch (failure) {
      setError(socialErrorMessage(failure));
      setPendingProvider(null);
    }
  }

  return (
    <div className="space-y-3">
      {error ? (
        <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="group" aria-label="Social sign-in">
        <Button
          type="button"
          variant="outline"
          disabled={disabled || pendingProvider !== null}
          onClick={() => void handleSocial("google")}
          className="min-h-12 w-full gap-2 text-sm font-semibold"
        >
          <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
          </svg>
          {pendingProvider === "google" ? "Continuing…" : "Continue with Google"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={disabled || pendingProvider !== null}
          onClick={() => void handleSocial("microsoft")}
          className="min-h-12 w-full gap-2 text-sm font-semibold"
        >
          <svg className="size-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
            <rect x="1" y="1" width="9" height="9" fill="#F25022" />
            <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
            <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
            <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
          </svg>
          {pendingProvider === "microsoft" ? "Continuing…" : "Continue with Microsoft"}
        </Button>
      </div>
      <div className="relative flex items-center py-0.5" aria-hidden="true">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">or</span>
        <div className="flex-1 border-t border-border" />
      </div>
    </div>
  );
}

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
  const response = await withSessionMutation(() => fetch("/api/auth/session", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ credential: token, returnTo: next, ...(requestedTenantId ? { requestedTenantId } : {}) }),
  }));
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
    {tenants.map((tenant) => <Button variant="outline" key={tenant.id} type="button" disabled={pending}
      className="min-h-12 w-full justify-start whitespace-normal text-left"
      onClick={() => onSelect(tenant.id)}>{tenant.name}</Button>)}
  </section>;
}

function Unavailable({ title, message = "The identity provider is not configured for this environment. No workspace session has been created." }: { title: string; message?: string }) {
  return (
    <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-5">
      <h2 className="font-semibold text-foreground">{title}</h2>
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
      <Button variant="link"
        type="button"
        className="font-medium underline"
        onClick={() => { setFailed(false); started.current = null; setRetry((value) => value + 1); }}
      >
        Try again
      </Button>
    </div>
  ) : null}
  </>;
}

function NeonEmailSignUp({ client, next, initialEmail = "", onStageChange }: {
  client: NeonAuthClient;
  next?: string;
  initialEmail?: string;
  onStageChange?: (stage: SignupStage) => void;
}) {
  const [stage, setStage] = useState<SignupStage>(initialEmail ? "verify" : "details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const errorMessage = useRef<HTMLParagraphElement>(null);
  useEffect(() => { onStageChange?.(stage); if (stage === "verify") codeInput.current?.focus(); }, [stage, onStageChange]);
  useEffect(() => { if (error) errorMessage.current?.focus(); }, [error]);
  useEffect(() => {
    if (!resendSeconds) return;
    const timer = setTimeout(() => setResendSeconds(seconds => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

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
      }, {
        // Neon auth 0.7 normalizes unrecognized provider codes to validation_failed.
        // Keep Better Auth's request/session hooks, but let its fetch layer return
        // the original error. signupErrorMessage exposes only our fixed messages.
        customFetchImpl: (input, init) => fetch(input, init),
      });
      if (result.error) { setError(signupErrorMessage(result.error)); return; }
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
        setResendSeconds(30);
        setNotice("We sent a verification code to your email.");
      }
    } catch (failure) {
      setError(created
        ? "Account created, but your workspace is unavailable. Try opening it again."
        : signupErrorMessage(failure));
    } finally {
      setPending(false);
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!/^\d{6}$/.test(code.trim())) { setError("Enter the six-digit code from your email."); return; }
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
    if (pending || resendSeconds > 0) return;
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
      setResendSeconds(30);
    } catch {
      setError("Could not send a new code yet. Try again shortly.");
    } finally {
      setPending(false);
    }
  }

  const fieldClass = "mt-2 min-h-12 w-full rounded-lg border border-border bg-background px-3 py-3 text-base md:text-base outline-none transition-shadow focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-60";
  const primaryClass = "min-h-12 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60";
  return (
    <div className="space-y-4">
      {error ? <p ref={errorMessage} tabIndex={-1} role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
      {notice ? <p role="status" className="text-sm text-muted-foreground">{notice}</p> : null}
      {stage === "details" ? (
        <>
          <SocialAuthButtons client={client} next={next} disabled={pending} />
          <form className="space-y-5" aria-busy={pending} onSubmit={(event) => void signUp(event)}>
            <label className="block text-sm font-medium">Name
              <Input className={fieldClass} autoComplete="name" required disabled={pending} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
            </label>
            <label className="block text-sm font-medium">Email
              <Input className={fieldClass} type="email" autoComplete="email" required disabled={pending} value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <div><label htmlFor="signup-password" className="block text-sm font-medium">Password</label>
              <div className="relative"><Input id="signup-password" className={`${fieldClass} pr-12`} type={showPassword ? "text" : "password"} aria-describedby="signup-password-help" autoComplete="new-password" minLength={8} required disabled={pending} value={password} onChange={(event) => setPassword(event.target.value)} />
                <Button variant="ghost" type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)} className="absolute right-0 bottom-0 flex size-12 items-center justify-center rounded-lg text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}</Button>
              </div><p id="signup-password-help" className="mt-2 text-xs leading-5 text-muted-foreground">Use at least 8 characters. A longer, unique password is best.</p>
            </div>
            <Button type="submit" disabled={pending} className={primaryClass}>
              {pending ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </>
      ) : null}
      {stage === "verify" ? (
        <form className="space-y-5" aria-busy={pending} onSubmit={(event) => void verify(event)}>
          <div className="flex items-start gap-3 rounded-xl bg-primary/5 p-4"><MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" /><p className="break-words text-sm leading-6 text-muted-foreground">Enter the six-digit code sent to {email}.</p></div>
          <label className="block text-sm font-medium">Verification code
            <Input ref={codeInput} className={`${fieldClass} text-center text-xl tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={pending} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              onPaste={event => { const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); if (digits) { event.preventDefault(); setCode(digits); } }} />
          </label>
          <Button type="submit" disabled={pending} className={primaryClass}>
            {pending ? "Verifying…" : "Verify email and continue"}
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">Can't find it? Check your spam folder, or request a new code below.</p>
          <Button variant="link" type="button" disabled={pending || resendSeconds > 0} className="min-h-11 text-sm font-medium text-primary underline underline-offset-4 disabled:opacity-60" onClick={() => void resendCode()}>
            {resendSeconds > 0 ? `Send a new code in ${resendSeconds}s` : "Send a new code"}
          </Button>
        </form>
      ) : null}
      {stage === "workspace" && tenants.length ? <TenantSelection tenants={tenants} pending={pending} onSelect={(id) => {
        setPending(true); setError(null);
        void openWorkspace(id).catch(() => setError("That organization is unavailable. Try again or choose another organization.")).finally(() => setPending(false));
      }} /> : null}
      {stage === "workspace" && !tenants.length ? (
        <Button variant="default" type="button" disabled={pending} className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
          onClick={() => { setPending(true); setError(null); void openWorkspace().catch(() => setError("Your workspace is unavailable. Try again.")).finally(() => setPending(false)); }}>
          {pending ? "Opening workspace…" : "Open workspace"}
        </Button>
      ) : null}
    </div>
  );
}

function SessionBridge({ next }: { next?: string }) {
  const client = getNeonAuthClient();
  if (!client) return null;
  return <BoundSessionBridge client={client} next={next} />;
}

function NeonEmailCodeSignIn({ client, next, onUsePassword }: {
  client: NeonAuthClient;
  next?: string;
  onUsePassword: () => void;
}) {
  const [stage, setStage] = useState<"email" | "code" | "workspace">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const codeInput = useRef<HTMLInputElement>(null);
  const errorMessage = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (stage === "code") codeInput.current?.focus(); }, [stage]);
  useEffect(() => { if (error) errorMessage.current?.focus(); }, [error]);
  useEffect(() => {
    if (!resendSeconds) return;
    const timer = setTimeout(() => setResendSeconds(seconds => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  async function sendCode(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (pending || resendSeconds > 0) return;
    const submittedEmail = email.trim();
    setPending(true); setError(null); setNotice(null);
    try {
      const result = await client.auth.emailOtp.sendVerificationOtp({ email: submittedEmail, type: "sign-in" });
      if (result.error) throw new Error("sign_in_code_unavailable");
      // Bind the challenge to the submitted address, including after a delayed response.
      setEmail(submittedEmail); setCode(""); setStage("code"); setResendSeconds(30);
      setNotice("If this address can sign in, a code is on its way. Check your inbox.");
    } catch {
      // Never expose provider messages that could reveal whether an account exists.
      setError("Email-code sign-in is unavailable right now. Use your password or try again later.");
    } finally { setPending(false); }
  }

  async function openWorkspace(requestedTenantId?: string) {
    try { completeSessionNavigation(await establishWorkspaceSession(next, requestedTenantId)); }
    catch (failure) {
      if (failure instanceof TenantSelectionRequired) setTenants(failure.tenants);
      else throw failure;
    }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!/^\d{6}$/.test(code.trim())) { setError("Enter the six-digit sign-in code from your email."); return; }
    setPending(true); setError(null); setNotice(null);
    let signedIn = false;
    try {
      const result = await client.auth.signIn.emailOtp({ email, otp: code.trim() });
      if (result.error || !result.data?.user) throw new Error("sign_in_code_rejected");
      signedIn = true; setCode(""); setStage("workspace");
      await openWorkspace();
    } catch {
      setError(signedIn
        ? "Signed in, but your workspace is unavailable. Try opening it again."
        : "That sign-in code could not be verified. Check the code or request a new one.");
    } finally { setPending(false); }
  }

  const fieldClass = "mt-2 min-h-12 w-full rounded-lg border border-border bg-background px-3 py-3 text-base md:text-base outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-60";
  const primaryClass = "min-h-12 w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60";
  return <div className="space-y-5">
    {stage === "email" ? <p className="text-sm leading-6 text-muted-foreground">We'll send a one-time sign-in code to your email.</p> : null}
    {error ? <p ref={errorMessage} tabIndex={-1} role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-foreground">{error}</p> : null}
    {notice ? <p role="status" className="text-sm leading-6 text-muted-foreground">{notice}</p> : null}
    {stage === "email" ? <form className="space-y-5" aria-busy={pending} onSubmit={event => void sendCode(event)}>
      <label className="block text-sm font-medium">Email
        <Input type="email" autoComplete="email" required disabled={pending} value={email} onChange={event => setEmail(event.target.value)} className={fieldClass} />
      </label>
      <Button type="submit" disabled={pending || resendSeconds > 0} className={primaryClass}>{pending ? "Sending code…" : resendSeconds > 0 ? `Send a sign-in code in ${resendSeconds}s` : "Send sign-in code"}</Button>
    </form> : null}
    {stage === "code" ? <form className="space-y-5" aria-busy={pending} onSubmit={event => void verify(event)}>
      <p className="break-words text-sm text-muted-foreground">Enter the code sent to {email}.</p>
      <label className="block text-sm font-medium">Sign-in code
        <Input ref={codeInput} className={`${fieldClass} text-center text-xl tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={pending} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          onPaste={event => { const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); if (digits) { event.preventDefault(); setCode(digits); } }} />
      </label>
      <Button type="submit" disabled={pending} className={primaryClass}>{pending ? "Signing in…" : "Verify code and sign in"}</Button>
      <p className="text-xs leading-5 text-muted-foreground">Check your spam folder if the email hasn't arrived. Only your latest code will work.</p>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        <Button variant="link" type="button" disabled={pending || resendSeconds > 0} className="min-h-11 text-sm font-medium text-primary underline underline-offset-4 disabled:opacity-60" onClick={() => void sendCode()}>{resendSeconds > 0 ? `Send a new code in ${resendSeconds}s` : "Send a new code"}</Button>
        <Button variant="link" type="button" disabled={pending} className="min-h-11 text-sm font-medium text-primary underline underline-offset-4 disabled:opacity-60" onClick={() => { setStage("email"); setCode(""); setError(null); setNotice(null); }}>Use another email</Button>
      </div>
    </form> : null}
    {stage === "workspace" && tenants.length ? <TenantSelection tenants={tenants} pending={pending} onSelect={id => {
      setPending(true); setError(null);
      void openWorkspace(id).catch(() => setError("That organization is unavailable. Try again or choose another organization.")).finally(() => setPending(false));
    }} /> : null}
    {stage === "workspace" && !tenants.length ? <Button type="button" disabled={pending} className={primaryClass} onClick={() => {
      setPending(true); setError(null);
      void openWorkspace().catch(() => setError("Your workspace is unavailable. Try again.")).finally(() => setPending(false));
    }}>{pending ? "Opening workspace…" : "Open workspace"}</Button> : null}
    {stage !== "workspace" ? <Button variant="link" type="button" disabled={pending} className="min-h-11 w-full text-sm font-medium text-primary underline underline-offset-4 disabled:opacity-60" onClick={onUsePassword}>Use password instead</Button> : null}
  </div>;
}

export function NeonAuthSignIn({ next, mode, onStageChange }: { next?: string; mode: "sign-in" | "sign-up"; onStageChange?: (stage: SignupStage) => void }) {
  const router = useRouter();
  const [emailCode, setEmailCode] = useState(false);
  const client = getNeonAuthClient();
  if (!neonAuthConfigured() || !client) {
    return <Unavailable title={mode === "sign-up" ? "Sign-up is temporarily unavailable" : "Sign-in is temporarily unavailable"} />;
  }
  if (mode === "sign-up") return <div data-auth-provider="neon"><NeonEmailSignUp client={client} next={next} onStageChange={onStageChange} /></div>;
  if (emailCode) return <div data-auth-provider="neon"><NeonEmailCodeSignIn client={client} next={next} onUsePassword={() => setEmailCode(false)} /></div>;
  return (
    <div data-auth-provider="neon">
      <div className="mb-4">
        <SocialAuthButtons client={client} next={next} />
      </div>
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
        <AuthView path={mode} localization={{ SIGN_IN_ACTION: "Sign in" }} classNames={{
          base: "w-full border-0 bg-transparent p-0 shadow-none",
          header: "hidden",
          content: "p-0",
          footer: "hidden",
        }} />
        <SessionBridge next={next} />
      </NeonAuthUIProvider>
      <div className="mt-5 border-t border-border pt-5">
        <Button type="button" variant="outline" className="min-h-12 w-full whitespace-normal text-sm font-semibold" onClick={() => setEmailCode(true)}>Sign in with an email code</Button>
      </div>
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
