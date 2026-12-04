"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Fingerprint } from "lucide-react";
import { LogoMark } from "@spineworkspace/design-system/primitives";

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
  TOO_MANY_REQUESTS: { title: "Too many attempts.", detail: "Wait a minute, then try again." },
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
    response = await fetch("/api/v1/auth/session", {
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
  callbackURL: string
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${authUrl}/sign-in/social`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ provider, callbackURL }),
    });
  } catch {
    throw new SignInProblem(UNREACHABLE);
  }
  const body = (await response.json().catch(() => null)) as { url?: unknown; code?: unknown; error?: unknown } | null;
  if (response.ok && typeof body?.url === "string") {
    return body.url;
  }
  if (body?.code === "PROVIDER_NOT_SUPPORTED") {
    throw new SignInProblem({
      title: `${provider.charAt(0).toUpperCase() + provider.slice(1)} sign-in is not enabled on this identity instance yet.`,
      detail: "Use Google sign-in or work email while OAuth client credentials are provisioned.",
    });
  }
  throw new SignInProblem({ title: "Social sign-in failed.", detail: "Try Google sign-in or your work email." });
}

export function ConsoleSignIn({
  authUrl,
  next,
  workbenchOrigin,
}: {
  authUrl: string | null;
  next?: string;
  workbenchOrigin: string | null;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [activeSocial, setActiveSocial] = useState<SocialProvider | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);
  const callbackHandled = useRef(false);

  async function complete(run: () => Promise<string>) {
    setPending(true);
    setProblem(null);
    try {
      window.location.assign(await run());
    } catch (error) {
      if (error instanceof ChooseOrganization) {
        setTenants(error.tenants);
      } else {
        setProblem(error instanceof SignInProblem ? error.problem : UNREACHABLE);
      }
      setPending(false);
      setActiveSocial(null);
    }
  }

  useEffect(() => {
    if (!authUrl || callbackHandled.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get("social_callback")) return;
    callbackHandled.current = true;
    void complete(async () => openConsoleSession(await oneAuthCredential(authUrl), next));
  }, [authUrl, next]);

  function startSocial(provider: SocialProvider) {
    if (pending) return;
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
    const returnUrl = new URL(window.location.href);
    returnUrl.searchParams.set("social_callback", provider);
    void complete(() => startSocialWithOneAuth(authUrl, provider, returnUrl.toString()));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authUrl || pending) return;
    void complete(async () => {
      await signInWithOneAuth(authUrl, email.trim(), password);
      return openConsoleSession(await oneAuthCredential(authUrl), next);
    });
  }

  function choose(tenantId: string) {
    if (!authUrl || pending) return;
    void complete(async () => openConsoleSession(await oneAuthCredential(authUrl), next, tenantId));
  }

  const workbench = (path: string) => (workbenchOrigin ? `${workbenchOrigin}${path}` : null);
  const links = [
    { label: "Create account", href: workbench("/signup") },
    { label: "Recover access", href: workbench("/auth/forgot-password") },
    { label: "Accept invitation", href: workbench("/invitations/accept") },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <main className={`console-sign-in flex min-h-dvh bg-[var(--cs-canvas)] text-[var(--cs-ink)] ${styles}`}>
      <section
        aria-label="Spine Intelligence Platform"
        className="relative hidden w-[52.5%] flex-col justify-between bg-[var(--cs-blue)] p-12 text-white lg:flex"
      >
        <BrandBadge />
        <div className="max-w-xl">
          <span className="inline-flex rounded-[14px] border border-[var(--cs-line)] bg-white/95 px-2 py-0.5 text-xs leading-5 text-[var(--cs-muted)]">
            Platform Console
          </span>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-[-0.025em]">
            Run your business through one governed operating environment.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-white/75">
            One Auth establishes identity. One Access resolves the organization, domain, data, tools, and actions
            available to you.
          </p>
          <ul className="mt-12 grid max-w-[36rem] grid-cols-3 gap-3">
            {[
              ["Identity", "Verified session"],
              ["Authority", "Policy-scoped access"],
              ["Continuity", "Resumable Work"],
            ].map(([label, value]) => (
              <li key={label} className="rounded-[22px] border border-[var(--cs-line)] bg-white/5 p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/70">{label}</p>
                <p className="mt-1 text-sm leading-5">{value}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs leading-4 text-white/60">Spine Intelligence Platform · One Auth · One Access</p>
      </section>

      <section className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-10">
        <div className="mb-8 w-full max-w-[36rem] lg:hidden">
          <BrandBadge compact />
        </div>
        <div className="w-full max-w-[36rem] rounded-[22px] border border-[var(--cs-line)] bg-white/80 px-6 py-7 shadow-sm sm:px-8">
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-[22px] bg-[var(--cs-blue)]/10 text-[var(--cs-blue)]"
          >
            <Fingerprint className="size-5" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--cs-muted)]">
            Platform Console
          </p>
          <h2 id="console-sign-in-title" className="mt-1 text-2xl font-semibold leading-8">
            Sign in to the Platform Console
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-[var(--cs-muted)]">
            Sign in through One Auth to see your organization&apos;s platform state. Owners and admins can also make changes.
          </p>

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
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--cs-muted)]">
                    Social &amp; Cloudflare One sign-in
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                    Social login enabled
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SOCIAL_PROVIDERS.map((provider) => (
                    <button
                      key={provider.id}
                      type="button"
                      disabled={pending}
                      data-social-provider={provider.id}
                      onClick={() => startSocial(provider.id)}
                      className="cs-control w-full justify-center border border-[var(--cs-line)] bg-white font-medium text-[var(--cs-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-[var(--cs-canvas)] disabled:opacity-60"
                    >
                      {pending && activeSocial === provider.id
                        ? `Connecting ${provider.shortLabel}…`
                        : provider.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[var(--cs-muted)]">
                <div className="h-px flex-1 bg-[var(--cs-line)]" />
                <span>or continue with work email</span>
                <div className="h-px flex-1 bg-[var(--cs-line)]" />
              </div>
              <form className="space-y-4" onSubmit={submit} aria-labelledby="console-sign-in-title">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Work email</span>
                <input
                  id="console-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={pending}
                  className="cs-control cs-input w-full"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Password</span>
                <input
                  id="console-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={pending}
                  className="cs-control cs-input w-full"
                />
              </label>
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
  "[--cs-blue:#0665ff]",
  "[--cs-blue-strong:#0459df]",
  "[--cs-link:#0459df]",
  "[--cs-ink:#08092e]",
  "[--cs-muted:#586581]",
  "[--cs-line:rgba(21,66,133,0.13)]",
  "[--cs-canvas:#f6faff]",
  "[&_.cs-control]:inline-flex [&_.cs-control]:h-11 [&_.cs-control]:items-center [&_.cs-control]:rounded-[14px] [&_.cs-control]:px-4 [&_.cs-control]:text-sm",
  "[&_.cs-control]:outline-none [&_.cs-control:focus-visible]:ring-2 [&_.cs-control:focus-visible]:ring-[var(--cs-blue)] [&_.cs-control:focus-visible]:ring-offset-2",
  "[&_.cs-input]:border [&_.cs-input]:border-[var(--cs-line)] [&_.cs-input]:bg-white [&_.cs-input]:px-3 [&_.cs-input]:shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
].join(" ");

function BrandBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex w-fit items-center gap-2 rounded-[22px] px-4 py-2.5 ${
        compact ? "border border-[var(--cs-line)] bg-white" : "bg-white"
      }`}
    >
      <LogoMark size="sm" />
      <div className="leading-none">
        <p className="text-sm font-semibold leading-5 text-[var(--cs-ink)]">
          Spine <span className="text-[var(--cs-blue)]">InnovTech</span>
        </p>
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--cs-muted)]">Platform</p>
      </div>
    </div>
  );
}
