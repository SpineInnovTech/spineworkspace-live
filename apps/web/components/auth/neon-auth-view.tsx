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

/** Social OAuth providers enabled on the active Neon Auth authority. */
export const SOCIAL_LOGIN_PROVIDERS = ["google"] as const;
export type SocialLoginProvider = (typeof SOCIAL_LOGIN_PROVIDERS)[number];

export type SignupStage = "details" | "verify" | "workspace";

type NeonAuthClient = NonNullable<ReturnType<typeof getNeonAuthClient>>;

type TenantChoice = { id: string; name: string };
class TenantSelectionRequired extends Error {
  constructor(readonly tenants: TenantChoice[]) { super("tenant_selection_required"); }
}

/**
 * A reader who started at the Console arrives with a preserved return
 * (`consoleHref`, validated server-side against the configured Console
 * origin). Completing sign-up hands them back to Console sign-in with that
 * return intact; everyone else keeps the normal Workbench destination.
 */
function navigateAfterSession(target: string, consoleHref?: string | null): void {
  if (consoleHref) {
    window.location.assign(consoleHref);
    return;
  }
  completeSessionNavigation(target);
}

async function establishWorkspaceSession(next?: string, requestedTenantId?: string): Promise<string> {
  // Prefer a signed 3-part JWT from the active client session (`set-auth-jwt`),
  // then fall back to the Neon Auth `/token` endpoint (with bearer token when
  // available so cross-origin third-party cookie restrictions do not block it).
  const client = getNeonAuthClient();
  let token: string | undefined;
  let opaqueToken: string | undefined;

  if (client?.auth) {
    const sessionRes = (await client.auth.getSession?.({ query: {} }).catch(() => null)) as {
      data?: { session?: { token?: string } | null } | null;
    } | null;
    const sessionToken = sessionRes?.data?.session?.token?.trim();
    if (sessionToken && sessionToken.split(".").length === 3) {
      token = sessionToken;
    } else if (sessionToken) {
      opaqueToken = sessionToken;
    }
  }

  if (!token) {
    const authUrl = neonAuthPublicUrl();
    if (!authUrl) throw new Error("identity_url_unavailable");
    const jwtResponse = await fetch(`${authUrl}/token`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      ...(opaqueToken ? { headers: { Authorization: `Bearer ${opaqueToken}` } } : {}),
    });
    if (!jwtResponse.ok) throw new Error("identity_token_unavailable");
    const jwtBody = (await jwtResponse.json().catch(() => null)) as { token?: string } | null;
    token = jwtBody?.token;
  }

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
  consoleHref,
}: {
  client: NeonAuthClient;
  next?: string;
  consoleHref?: string | null;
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
        navigateAfterSession(await establishWorkspaceSession(next), consoleHref);
      } catch (error) {
        if (error instanceof TenantSelectionRequired) setTenants(error.tenants);
        else { started.current = null; setFailed(true); }
      }
    })();
  }, [client, consoleHref, next, retry, userId]);

  async function selectTenant(id: string) {
    if (selecting) return;
    setSelecting(true); setFailed(false);
    try { navigateAfterSession(await establishWorkspaceSession(next, id), consoleHref); }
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

function NeonEmailSignUp({ client, next, consoleHref, initialEmail = "", onStageChange }: {
  client: NeonAuthClient;
  next?: string;
  consoleHref?: string | null;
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
    try { navigateAfterSession(await establishWorkspaceSession(next, requestedTenantId), consoleHref); }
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
        <div className="space-y-4">
          <NeonSocialLoginButtons client={client} next={next} consoleHref={consoleHref} returnPath="/signup" disabled={pending} />
          <div className="relative flex items-center py-1 text-xs uppercase text-muted-foreground">
            <span className="grow border-t border-border" />
            <span className="px-3">or continue with email</span>
            <span className="grow border-t border-border" />
          </div>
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
        </div>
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

function buildSocialCallbackUrl(path: "/login" | "/signup", next?: string, consoleHref?: string | null): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const target = new URL(path, origin || "https://app.spineworkspace.com");
  if (next) target.searchParams.set("next", next);
  // Preserve the Console return across the OAuth round trip so a social
  // sign-up still hands the reader back to Console sign-in.
  if (consoleHref) {
    try {
      const consoleNext = new URL(consoleHref).searchParams.get("next");
      if (consoleNext) target.searchParams.set("console_next", consoleNext);
    } catch {
      // An unparseable handoff target must not break social sign-in.
    }
  }
  return origin ? target.toString() : target.pathname + target.search;
}

function NeonSocialLoginButtons({
  client,
  next,
  consoleHref,
  returnPath = "/login",
  disabled = false,
}: {
  client: NeonAuthClient;
  next?: string;
  consoleHref?: string | null;
  returnPath?: "/login" | "/signup";
  disabled?: boolean;
}) {
  const [socialPending, setSocialPending] = useState<SocialLoginProvider | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);

  async function startSocial(provider: SocialLoginProvider) {
    if (disabled || socialPending) return;
    setSocialPending(provider);
    setSocialError(null);
    try {
      const signInSocial = (
        client.auth as unknown as {
          signIn?: {
            social?: (input: {
              provider: SocialLoginProvider;
              callbackURL: string;
            }) => Promise<{ data?: { url?: string } | null; error?: { message?: string } | null }>;
          };
        }
      )?.signIn?.social;
      if (typeof signInSocial !== "function") {
        setSocialError("Social sign-in is unavailable right now.");
        setSocialPending(null);
        return;
      }
      const callbackURL = buildSocialCallbackUrl(returnPath, next, consoleHref);
      const res = await signInSocial({ provider, callbackURL });
      if (res?.error) {
        setSocialError("Google sign-in could not be started. Try again or use email.");
        setSocialPending(null);
        return;
      }
      if (res?.data?.url && typeof window !== "undefined") {
        window.location.assign(res.data.url);
      }
    } catch {
      setSocialError("Google sign-in could not be started. Try again or use email.");
      setSocialPending(null);
    }
  }

  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || socialPending !== null}
        className="min-h-12 w-full justify-center gap-2 text-sm font-semibold"
        onClick={() => void startSocial("google")}
      >
        {socialPending === "google" ? "Redirecting to Google…" : "Continue with Google"}
      </Button>
      {socialError ? (
        <p role="alert" className="text-xs text-destructive">
          {socialError}
        </p>
      ) : null}
    </div>
  );
}

function SessionBridge({ next, consoleHref }: { next?: string; consoleHref?: string | null }) {
  const client = getNeonAuthClient();
  if (!client) return null;
  return <BoundSessionBridge client={client} next={next} consoleHref={consoleHref} />;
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

export function NeonAuthSignIn({ next, mode, onStageChange, consoleHref }: { next?: string; mode: "sign-in" | "sign-up"; onStageChange?: (stage: SignupStage) => void; consoleHref?: string | null }) {
  const router = useRouter();
  const [emailCode, setEmailCode] = useState(false);
  const autoSocialStarted = useRef(false);
  const client = getNeonAuthClient();

  useEffect(() => {
    if (!client || autoSocialStarted.current || typeof window === "undefined") return;
    const requestedProvider = new URLSearchParams(window.location.search).get("provider");
    if (requestedProvider !== "google") return;
    const signInSocial = (
      client.auth as unknown as {
        signIn?: {
          social?: (input: {
            provider: SocialLoginProvider;
            callbackURL: string;
          }) => Promise<unknown>;
        };
      }
    )?.signIn?.social;
    if (typeof signInSocial !== "function") return;
    autoSocialStarted.current = true;
    const callbackURL = buildSocialCallbackUrl(mode === "sign-up" ? "/signup" : "/login", next, consoleHref);
    void signInSocial({ provider: "google", callbackURL });
  }, [client, consoleHref, mode, next]);

  if (!neonAuthConfigured() || !client) {
    return <Unavailable title={mode === "sign-up" ? "Sign-up is temporarily unavailable" : "Sign-in is temporarily unavailable"} />;
  }
  const socialCallbackPath = `${mode === "sign-up" ? "/signup" : "/login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  if (mode === "sign-up") {
    return (
      <div data-auth-provider="neon">
        <NeonEmailSignUp client={client} next={next} consoleHref={consoleHref} onStageChange={onStageChange} />
        <SessionBridge next={next} consoleHref={consoleHref} />
      </div>
    );
  }
  if (emailCode) return <div data-auth-provider="neon"><NeonEmailCodeSignIn client={client} next={next} onUsePassword={() => setEmailCode(false)} /></div>;
  return (
    <div data-auth-provider="neon">
      <NeonAuthUIProvider
        authClient={client.auth}
        emailVerification={{ otp: true }}
        social={{ providers: [...SOCIAL_LOGIN_PROVIDERS] }}
        baseURL={typeof window === "undefined" ? "" : window.location.origin}
        redirectTo={socialCallbackPath}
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
        <AuthView
          path={mode}
          callbackURL={socialCallbackPath}
          redirectTo={next || "/workspace"}
          localization={{ SIGN_IN_ACTION: "Sign in" }}
          classNames={{
            base: "w-full border-0 bg-transparent p-0 shadow-none",
            header: "hidden",
            content: "p-0",
            footer: "hidden",
          }}
        />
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
