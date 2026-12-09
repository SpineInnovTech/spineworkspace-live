"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Building2, Database, Fingerprint, Scale } from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system/primitives";
import { trackEvent } from "@/lib/analytics";
import {
  CONSOLE_SIGNUP_RETURN_COOKIE,
  boundedConsolePath,
  signupReturnCookie,
} from "@/lib/console-login";
import { consolePath } from "@/lib/console-path";

type SocialProvider = "google" | "github" | "microsoft" | "cloudflare-one";
type TenantChoice = { id: string; name: string };
type Problem = { title: string; detail?: string; workbench?: boolean };

const SOCIAL_PROVIDERS: ReadonlyArray<{ id: SocialProvider; label: string; shortLabel: string }> = [
  { id: "google", label: "Continue with Google", shortLabel: "Google" },
  { id: "github", label: "Continue with GitHub", shortLabel: "GitHub" },
  { id: "microsoft", label: "Continue with Microsoft", shortLabel: "Microsoft" },
  { id: "cloudflare-one", label: "Continue with Cloudflare One SSO", shortLabel: "Cloudflare One" },
];

const SIGN_IN_PROBLEMS: Record<string, Problem> = {
  INVALID_EMAIL_OR_PASSWORD: { title: "That email and password don't match an account." },
  EMAIL_NOT_VERIFIED: {
    title: "Verify your email address first.",
    detail: "Open the verification link we sent when the account was created, then sign in here.",
  },
  INVALID_ORIGIN: {
    title: "The sign-in service doesn't accept this Console's address yet.",
    detail: "A platform operator needs to add this address to the trusted domains of the sign-in service.",
  },
  PROVIDER_NOT_FOUND: {
    title: "This social sign-in provider isn't enabled yet.",
    detail: "A platform operator needs to configure this OAuth provider in One Auth.",
  },
  TOO_MANY_REQUESTS: { title: "Too many attempts.", detail: "Wait a minute, then try again." },
};

const SOCIAL_CALLBACK_PROBLEMS: Record<string, Problem> = {
  access_denied: {
    title: "Social sign-in was cancelled.",
    detail: "Choose a provider again or sign in with your work email and password.",
  },
  unable_to_create_user: {
    title: "Couldn't complete social sign-in.",
    detail: "Sign in with your work email or ask a platform operator for access.",
  },
};

const SESSION_PROBLEMS: Record<string, Problem> = {
  console_admin_required: {
    title: "This account isn't an administrator here.",
    detail: "The Platform Console is for organization administrators and platform operators.",
    workbench: true,
  },
  organization_access_denied: { title: "You no longer have access to that organization." },
  credential_rejected: { title: "Your sign-in couldn't be verified.", detail: "Sign in again." },
  identity_unavailable: { title: "Sign-in is temporarily unavailable.", detail: "Try again in a moment." },
  sign_in_unconfigured: { title: "Sign-in isn't configured for this Console yet." },
  origin_rejected: { title: "This sign-in request was blocked.", detail: "Reload the page and try again." },
};

const UNREACHABLE: Problem = {
  title: "Couldn't reach the sign-in service.",
  detail: "Check your connection and try again.",
};

class SignInProblem extends Error {
  constructor(readonly problem: Problem) {
    super(problem.title);
  }
}

class ChooseOrganization extends Error {
  constructor(readonly tenants: TenantChoice[]) {
    super("tenant_selection_required");
  }
}

function isSafeRedirectUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    return url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  } catch {
    return false;
  }
}

async function signInWithOneAuth(authUrl: string, email: string, password: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${authUrl}/sign-in/email`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new SignInProblem(UNREACHABLE);
  }
  if (response.ok) return;
  const body = (await response.json().catch(() => null)) as { code?: unknown } | null;
  const code = typeof body?.code === "string" ? body.code : response.status === 429 ? "TOO_MANY_REQUESTS" : "";
  throw new SignInProblem(SIGN_IN_PROBLEMS[code] ?? { title: "Sign-in failed.", detail: "Try again." });
}

/** The signed One Auth credential that the Console session exchange verifies. */
async function oneAuthCredential(authUrl: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${authUrl}/token`, { credentials: "include", cache: "no-store" });
  } catch {
    throw new SignInProblem(UNREACHABLE);
  }
  const body = response.ok ? ((await response.json().catch(() => null)) as { token?: unknown } | null) : null;
  if (typeof body?.token !== "string" || body.token.split(".").length !== 3) {
    throw new SignInProblem(SESSION_PROBLEMS.credential_rejected);
  }
  return body.token;
}

async function openConsoleSession(credential: string, next: string | undefined, tenantId?: string): Promise<string> {
  let response: Response;
  try {
    response = await fetch(consolePath("/api/v1/auth/session"), {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ credential, ...(next ? { next } : {}), ...(tenantId ? { tenantId } : {}) }),
    });
  } catch {
    throw new SignInProblem(UNREACHABLE);
  }
  const body = (await response.json().catch(() => null)) as {
    destination?: unknown;
    error?: unknown;
    tenants?: unknown;
  } | null;
  if (response.ok && typeof body?.destination === "string") return body.destination;
  if (response.status === 409 && body?.error === "tenant_selection_required" && Array.isArray(body.tenants)) {
    const tenants = body.tenants.filter(
      (tenant): tenant is TenantChoice =>
        Boolean(tenant) && typeof tenant.id === "string" && typeof tenant.name === "string"
    );
    if (tenants.length) throw new ChooseOrganization(tenants);
  }
  const code = typeof body?.error === "string" ? body.error : "identity_unavailable";
  throw new SignInProblem(SESSION_PROBLEMS[code] ?? SESSION_PROBLEMS.identity_unavailable);
}

async function startSocialWithOneAuth(
  authUrl: string,
  provider: Exclude<SocialProvider, "cloudflare-one">,
  next: string | undefined
): Promise<string> {
  const safeNext = boundedConsolePath(next);
  const origin = new URL(window.location.href).origin;
  const callback = new URL(consolePath("/login"), origin);
  callback.searchParams.set("social", "1");
  if (safeNext && safeNext !== "/") callback.searchParams.set("next", safeNext);
  const errorCallback = new URL(consolePath("/login"), origin);
  errorCallback.searchParams.set("social_error", "1");
  if (safeNext && safeNext !== "/") errorCallback.searchParams.set("next", safeNext);

  let response: Response;
  try {
    response = await fetch(`${authUrl}/sign-in/social`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        provider,
        callbackURL: callback.toString(),
        errorCallbackURL: errorCallback.toString(),
        disableRedirect: true,
      }),
    });
  } catch {
    throw new SignInProblem(UNREACHABLE);
  }
  const body = (await response.json().catch(() => null)) as { url?: unknown; code?: unknown; error?: unknown } | null;
  if (!response.ok) {
    const code = typeof body?.code === "string" ? body.code : response.status === 429 ? "TOO_MANY_REQUESTS" : "";
    if (code === "PROVIDER_NOT_SUPPORTED") {
      throw new SignInProblem({
        title: `${provider.charAt(0).toUpperCase() + provider.slice(1)} sign-in is not enabled on this identity instance yet.`,
        detail: "Use Google sign-in or work email while OAuth client credentials are provisioned.",
      });
    }
    throw new SignInProblem(
      SIGN_IN_PROBLEMS[code] ?? {
        title: "Social sign-in couldn't be started.",
        detail: "Try again or sign in with your work email and password.",
      }
    );
  }
  if (!isSafeRedirectUrl(body?.url)) {
    throw new SignInProblem({
      title: "Social sign-in returned an invalid redirect.",
      detail: "Try again or sign in with your work email and password.",
    });
  }
  return body.url;
}

export function ConsoleSignIn({
  authUrl,
  next,
  workbenchOrigin,
  socialCallback = false,
  socialError,
}: {
  authUrl: string | null;
  next?: string;
  workbenchOrigin: string | null;
  socialCallback?: boolean;
  socialError?: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [activeSocial, setActiveSocial] = useState<SocialProvider | null>(null);
  const [problem, setProblem] = useState<Problem | null>(() =>
    socialError
      ? SOCIAL_CALLBACK_PROBLEMS[socialError] ?? {
          title: "Social sign-in couldn't be completed.",
          detail: "Try again or sign in with your work email and password.",
        }
      : null
  );
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const callbackHandled = useRef(false);

  async function complete(
    run: () => Promise<string>,
    method: "social" | "email" | "tenant_selection",
    recordSuccess = true
  ) {
    setPending(true);
    setProblem(null);
    try {
      const destination = await run();
      if (recordSuccess) {
        trackEvent("sign_in_succeeded", {
          method,
          surface: "platform_console",
        });
      }
      window.location.assign(destination);
    } catch (error) {
      if (error instanceof ChooseOrganization) {
        trackEvent("sign_in_failed", {
          reason: "tenant_selection_required",
          method,
          surface: "platform_console",
        });
        setTenants(error.tenants);
      } else {
        trackEvent("sign_in_failed", {
          reason: "auth_error",
          method,
          surface: "platform_console",
        });
        setProblem(error instanceof SignInProblem ? error.problem : UNREACHABLE);
      }
      setPending(false);
      setActiveSocial(null);
    }
  }

  useEffect(() => {
    if (!authUrl || callbackHandled.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const hasQueryCallback = Boolean(params.get("social_callback") || params.get("social") === "1");
    if (!socialCallback && !hasQueryCallback) return;
    callbackHandled.current = true;
    const clean = new URL(window.location.href);
    clean.searchParams.delete("social");
    clean.searchParams.delete("social_callback");
    if (typeof window.history?.replaceState === "function") {
      window.history.replaceState({}, "", clean.pathname + clean.search + clean.hash);
    }
    void complete(async () => openConsoleSession(await oneAuthCredential(authUrl), next), "social");
  }, [authUrl, next, socialCallback]);

  // One-shot: the login page consumed any preserved Create Account return on
  // this request. Clear it so a later visit starts without a stale destination.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.cookie = `${CONSOLE_SIGNUP_RETURN_COOKIE}=; path=/; max-age=0`;
  }, []);

  function startSocial(provider: SocialProvider) {
    if (pending) return;
    trackEvent("sign_in_started", {
      method: "social",
      provider,
      surface: "platform_console",
    });
    setActiveSocial(provider);
    if (provider === "cloudflare-one") {
      window.location.assign("/cdn-cgi/access/login");
      return;
    }
    if (!authUrl) {
      setActiveSocial(null);
      setProblem(SESSION_PROBLEMS.sign_in_unconfigured);
      return;
    }
    void complete(() => startSocialWithOneAuth(authUrl, provider, next), "social", false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authUrl || pending) return;
    trackEvent("sign_in_started", {
      method: "email",
      provider: "email",
      surface: "platform_console",
    });
    void complete(async () => {
      await signInWithOneAuth(authUrl, email.trim(), password);
      return openConsoleSession(await oneAuthCredential(authUrl), next);
    }, "email");
  }

  function choose(tenantId: string) {
    if (!authUrl || pending) return;
    void complete(async () => openConsoleSession(await oneAuthCredential(authUrl), next, tenantId), "tenant_selection");
  }

  const workbench = (path: string) => (workbenchOrigin ? `${workbenchOrigin}${path}` : null);
  // Create Account must not drop the readiness return: it rides to Workbench
  // signup as a bounded `console_next` and is kept in a first-party cookie so
  // a fresh visit to /login restores it. Both the param and the cookie are
  // re-validated as bounded Console paths on every read.
  const signupReturn = signupReturnCookie(next);
  // `signupReturn.value` is already percent-encoded for cookie and query use.
  const signupHref = workbench(
    signupReturn ? `/signup?console_next=${signupReturn.value}` : "/signup"
  );
  const links = [
    { label: "Forgot password / Recovery", href: workbench("/auth/forgot-password") },
    { label: "Accept invitation", href: workbench("/invitations/accept") },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <main data-uxpilot-frame="IDN-AUTH-001" className={`console-sign-in flex min-h-dvh bg-[var(--cs-canvas)] text-[var(--cs-ink)] ${styles}`}>
      <section
        aria-label="Spine Intelligence Platform"
        className="hidden w-[45%] shrink-0 flex-col justify-between gap-12 bg-[var(--cs-brand-panel)] px-10 py-16 text-white lg:flex xl:px-16"
      >
        <BrandBadge />
        <div className="max-w-xl">
          <p className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl xl:leading-[60px]">
            Context you own.<br />AI you rent.<br />Approval in between.
          </p>
          <p className="mt-6 max-w-lg text-base leading-7 text-white/75">
            One Auth establishes identity. One Access resolves the organization, domain, data, tools, and actions
            available to you.
          </p>
        </div>
        <ul className="space-y-8">
          {([
            [Database, "Data sovereignty", "Access to records is scoped to your organization."],
            [Fingerprint, "Identity and access", "One Access evaluates what the signed-in identity can do."],
            [Scale, "Audit-first protocol", "Required approvals stay with authorized people."],
          ] as const).map(([Icon, label, value]) => (
            <li key={label} className="flex items-start gap-4">
              <Icon className="mt-1 size-5 shrink-0 text-indigo-300" aria-hidden="true" />
              <div><p className="font-medium">{label}</p><p className="mt-0.5 text-sm text-slate-300">{value}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-10">
        <div className="mb-6 w-full max-w-[420px] lg:hidden">
          <BrandBadge compact />
        </div>
        <div className="w-full max-w-[420px] rounded-xl border border-[var(--cs-line)] bg-white p-6 shadow-sm sm:p-8">
          <div className={`grid border-b border-slate-100 text-center text-sm ${signupHref ? "grid-cols-2" : "grid-cols-1"}`}>
            <h1 id="console-sign-in-title" className="relative flex min-h-11 items-center justify-center font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-indigo-600">
              Sign In<span className="sr-only"> to the Platform Console</span>
            </h1>
            {signupHref ? (
              <a
                href={signupHref}
                onClick={() => {
                  trackEvent("create_account_clicked", {
                    surface: "platform_console",
                  });
                  if (!signupReturn || typeof document === "undefined") return;
                  document.cookie = `${signupReturn.name}=${signupReturn.value}; path=/; max-age=${signupReturn.maxAge}; samesite=lax`;
                }}
                className="flex min-h-11 items-center justify-center font-medium text-[var(--cs-muted)] hover:text-indigo-700"
              >
                Create Account
              </a>
            ) : null}
          </div>

          {!authUrl ? (
            <p role="alert" className="mt-6 rounded-[14px] border border-[var(--cs-line)] bg-[var(--cs-canvas)] p-4 text-sm leading-6">
              Sign-in isn&apos;t configured for this deployment. Set <code className="font-mono">NEON_AUTH_URL</code> to
              the One Auth endpoint.
            </p>
          ) : tenants.length ? (
            <div className="mt-6 space-y-3" role="group" aria-label="Choose organization">
              <p className="text-sm font-medium">Choose the organization to administer</p>
              {tenants.map((tenant) => (
                <button
                  key={tenant.id}
                  type="button"
                  disabled={pending}
                  className="cs-control w-full justify-start border border-[var(--cs-line)] bg-white text-left hover:bg-[var(--cs-canvas)]"
                  onClick={() => choose(tenant.id)}
                >
                  {tenant.name}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-5" data-social-login-enabled="true">
              <div className="space-y-3" role="group" aria-label="Sign-in providers">
                {SOCIAL_PROVIDERS.map((provider) => (
                  <button
                    key={provider.id}
                    type="button"
                    disabled={pending}
                    data-social-provider={provider.id}
                    onClick={() => startSocial(provider.id)}
                    className={`cs-control w-full justify-center gap-2 border border-[var(--cs-line)] font-medium hover:bg-slate-100 disabled:opacity-60 ${provider.id === "cloudflare-one" ? "bg-slate-50" : "bg-white"}`}
                  >
                    {provider.id === "cloudflare-one" ? <Building2 className="size-4" aria-hidden="true" /> : null}
                    {pending && activeSocial === provider.id
                      ? `Connecting ${provider.shortLabel}…`
                      : provider.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[var(--cs-muted)]">
                <div className="h-px flex-1 bg-[var(--cs-line)]" />
                <span>or continue with work email</span>
                <div className="h-px flex-1 bg-[var(--cs-line)]" />
              </div>
              <form className="space-y-4" onSubmit={submit} aria-labelledby="console-sign-in-title">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">Work email</span>
                  <input
                    id="console-email"
                    type="email"
                    autoComplete="username"
                    placeholder="name@company.com"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={pending}
                    className="cs-control cs-input w-full"
                  />
                </label>
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="console-password" className="text-xs font-semibold uppercase tracking-wider text-slate-700">Password</label>
                    <button type="button" aria-controls="console-password" aria-label={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)} className="min-h-8 rounded px-2 text-xs font-medium text-indigo-700 hover:underline">{passwordVisible ? "Hide" : "Show"}</button>
                  </div>
                  <input
                    id="console-password"
                    type={passwordVisible ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    disabled={pending}
                    className="cs-control cs-input w-full"
                  />
                </div>
                <button
                  type="submit"
                  disabled={pending || !email.trim() || !password}
                  className="cs-control w-full justify-center bg-[var(--cs-blue)] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-[var(--cs-blue-strong)] disabled:opacity-60"
                >
                  {pending ? "Signing in…" : "Sign in"}
                </button>
              </form>
            </div>
          )}

          {problem ? (
            <div role="alert" className="mt-4 rounded-[14px] border border-red-500/30 bg-red-500/10 p-3 text-sm leading-6">
              <p className="font-medium">{problem.title}</p>
              {problem.detail ? <p className="text-[var(--cs-muted)]">{problem.detail}</p> : null}
              {problem.workbench && workbenchOrigin ? (
                <a className="mt-1 inline-block font-medium text-[var(--cs-link)] underline-offset-4 hover:underline" href={`${workbenchOrigin}/login`}>
                  Open the Workbench instead
                </a>
              ) : null}
            </div>
          ) : null}

          {links.length ? (
            <nav aria-label="Account help" className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--cs-line)] pt-5">
              {links.map((link) => (
                <a key={link.label} href={link.href} className="text-sm font-medium text-[var(--cs-link)] underline-offset-4 hover:underline">
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
          <p className="mt-4 text-xs leading-5 text-[var(--cs-muted)]">
            Authentication establishes identity only. Provider, domain, record, and action authority are evaluated
            separately. This Console keeps its own session: it ends after 8 hours, changes ask you to sign in again
            after 15 minutes, and signing in here doesn&apos;t sign you in to the Workbench.
          </p>
        </div>
      </section>
    </main>
  );
}

/** Figma "Spine Platform" sign-in palette, scoped to this page. */
const styles = [
  "[--cs-brand-panel:#0f172a]",
  "[--cs-blue:#4f46e5]",
  "[--cs-blue-strong:#4338ca]",
  "[--cs-link:#4338ca]",
  "[--cs-ink:#0f172a]",
  "[--cs-muted:#475569]",
  "[--cs-line:#e2e8f0]",
  "[--cs-canvas:#f8fafc]",
  "[&_.cs-control]:inline-flex [&_.cs-control]:h-11 [&_.cs-control]:items-center [&_.cs-control]:rounded-lg [&_.cs-control]:px-4 [&_.cs-control]:text-sm",
  "[&_.cs-control]:outline-none [&_.cs-control:focus-visible]:ring-2 [&_.cs-control:focus-visible]:ring-[var(--cs-blue)] [&_.cs-control:focus-visible]:ring-offset-2",
  "[&_.cs-input]:border [&_.cs-input]:border-[var(--cs-line)] [&_.cs-input]:bg-white [&_.cs-input]:px-3 [&_.cs-input]:shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
].join(" ");

function BrandBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex w-fit items-center gap-3 ${
        compact ? "text-slate-900" : "text-white"
      }`}
    >
      <span className="grid size-8 place-items-center rounded border border-current bg-white/95">
        <LogoMark size="sm" />
      </span>
      <p className="text-xl font-semibold leading-7">SpineWorkspace</p>
    </div>
  );
}
