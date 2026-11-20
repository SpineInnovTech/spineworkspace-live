"use client";

import { useState, type FormEvent } from "react";
import { Button, Input, Label, LogoMark } from "@spineworkspace/design-system/primitives";

type TenantChoice = { id: string; name: string };
type Problem = { title: string; detail?: string; workbench?: boolean };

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
  const [problem, setProblem] = useState<Problem | null>(null);
  const [tenants, setTenants] = useState<TenantChoice[]>([]);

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
    }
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

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <LogoMark size="sm" />
          <div className="leading-none">
            <p className="text-sm font-semibold leading-6 tracking-tight">SpineWorkspace</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Platform Console
            </p>
          </div>
        </div>

        <section aria-labelledby="console-sign-in-title" className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h1 id="console-sign-in-title" className="text-xl font-semibold tracking-tight">
            Administrator sign-in
          </h1>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            For organization administrators and platform operators. Use your SpineWorkspace account.
          </p>

          {!authUrl ? (
            <p role="alert" className="mt-5 rounded-md border border-border bg-muted/40 p-3 text-sm leading-6">
              Sign-in isn&apos;t configured for this deployment. Set <code className="font-mono">NEON_AUTH_URL</code>{" "}
              to the One Auth endpoint.
            </p>
          ) : tenants.length ? (
            <div className="mt-5 space-y-3" aria-label="Choose organization">
              <p className="text-sm font-medium">Choose the organization to administer</p>
              {tenants.map((tenant) => (
                <Button
                  key={tenant.id}
                  type="button"
                  variant="outline"
                  disabled={pending}
                  className="min-h-11 w-full justify-start whitespace-normal text-left"
                  onClick={() => choose(tenant.id)}
                >
                  {tenant.name}
                </Button>
              ))}
            </div>
          ) : (
            <form className="mt-5 space-y-4" onSubmit={submit} noValidate={false}>
              <div className="space-y-1.5">
                <Label htmlFor="console-email">Email</Label>
                <Input
                  id="console-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={pending}
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="console-password">Password</Label>
                  {workbenchOrigin ? (
                    <a
                      className="text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
                      href={`${workbenchOrigin}/auth/forgot-password`}
                    >
                      Forgot password?
                    </a>
                  ) : null}
                </div>
                <Input
                  id="console-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={pending}
                />
              </div>
              <Button type="submit" className="w-full" disabled={pending || !email.trim() || !password}>
                {pending ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          )}

          {problem ? (
            <div role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm leading-6">
              <p className="font-medium">{problem.title}</p>
              {problem.detail ? <p className="text-muted-foreground">{problem.detail}</p> : null}
              {problem.workbench && workbenchOrigin ? (
                <a className="mt-1 inline-block font-medium underline underline-offset-4" href={`${workbenchOrigin}/login`}>
                  Open the Workbench instead
                </a>
              ) : null}
            </div>
          ) : null}
        </section>

        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
          Signing in here doesn&apos;t sign you in to the Workbench. The Console session ends after 8 hours, and
          changes ask you to sign in again after 15 minutes.
        </p>
      </div>
    </main>
  );
}
