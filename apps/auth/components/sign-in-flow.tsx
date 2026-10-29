"use client";

import { useState } from "react";
import { Banner, Button, Panel } from "@spineworkspace/one-access-ui";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { CLIENT_APPS, type RedirectState } from "../lib/fixtures";

type Step = "sign-in" | "consent" | "success" | "error";

interface SignedInUser {
  name?: string;
  email?: string;
}

const redirectStates: Record<
  RedirectState,
  { title: string; body: string; variant: "success" | "warning" | "destructive" | "info" }
> = {
  safe: {
    title: "Verified redirect",
    body: "The return destination matches a registered URI for this client.",
    variant: "success",
  },
  unknown: {
    title: "Unrecognized redirect",
    body: "This destination is not in the approved registry. Review before continuing.",
    variant: "warning",
  },
  mismatched: {
    title: "Redirect mismatch",
    body: "The requested URI does not match the registered value exactly.",
    variant: "destructive",
  },
  blocked: {
    title: "Redirect blocked",
    body: "This destination is on the deny list and cannot be used.",
    variant: "destructive",
  },
};

export function SignInFlow() {
  const [step, setStep] = useState<Step>("sign-in");
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [redirect, setRedirect] = useState<RedirectState>("safe");
  const client = CLIENT_APPS[0];
  const rs = redirectStates[redirect];

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/auth/neon/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, returnPath: "/workspace" }),
      });
      const data = (await response.json().catch(() => null)) as { email?: string } | null;
      if (!response.ok) {
        setStep("error");
        return;
      }
      setUser({ email: data?.email || email });
      setStep("consent");
    } catch {
      setStep("error");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 lg:grid-cols-2 lg:px-6">
      {/* Sign-in card */}
      <Panel
        title="Sign in to One Access"
        description="Hosted central authentication for every approved client."
      >
        {step === "sign-in" && (
          <form className="flex flex-col gap-4" onSubmit={(event) => void signIn(event)}>
            <label className="text-sm">
              Email
              <input className="mt-1 w-full rounded-md border px-3 py-2" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="text-sm">
              Password
              <input className="mt-1 w-full rounded-md border px-3 py-2" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <Button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
            <p className="text-xs leading-5 text-muted-foreground">
              Protected by Neon Auth. Your credentials are never shared with client applications.
            </p>
          </form>
        )}

        {step === "consent" && (
          <div className="flex flex-col gap-4">
            <Banner variant={rs.variant} title={rs.title}>
              {rs.body}
            </Banner>
            {user && (
              <p className="text-sm text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium text-foreground">{user.name || user.email}</span>
              </p>
            )}
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
              <p className="font-medium">{client.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Client ID {client.clientId} · {client.host}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {client.scopes.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  if (!user) {
                    setStep("error");
                    return;
                  }
                  setStep("success");
                }}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden />
                Approve
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => setStep("error")}>
                Deny
              </Button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2 className="h-10 w-10 text-[color:var(--oa-success)]" aria-hidden />
            <p className="text-sm font-medium">Access approved</p>
            <p className="max-w-xs text-sm text-muted-foreground leading-6">
              A scoped, expiring grant was issued to {client.name}. No provider credentials were
              shared.
            </p>
            <Button variant="secondary" onClick={() => setStep("sign-in")}>
              Start over
            </Button>
          </div>
        )}

        {step === "error" && (
          <div className="flex flex-col gap-3">
            <Banner variant="destructive" title="Access denied">
              The consent request was declined. No grant was issued.
            </Banner>
            <Button variant="secondary" onClick={() => setStep("sign-in")}>
              Back to sign in
            </Button>
          </div>
        )}
      </Panel>

      {/* Context + redirect state demo */}
      <div className="flex flex-col gap-6">
        <Panel
          title="Requesting application"
          description="Approved client registry entry for this request."
        >
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Application</dt>
              <dd className="font-medium">{client.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Host</dt>
              <dd className="font-medium">{client.host}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Redirect URI</dt>
              <dd className="font-mono text-xs">{client.redirectUris[0]}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Environment</dt>
              <dd className="font-medium">{client.environments.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Status</dt>
              <dd className="font-medium capitalize">{client.status}</dd>
            </div>
          </dl>
        </Panel>

        <Panel
          title="Redirect safety states"
          description="Preview how the portal treats each redirect outcome."
        >
          <div className="flex flex-col gap-2">
            {(Object.keys(redirectStates) as RedirectState[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setRedirect(k)}
                className={`rounded-md border px-3 py-2 text-left text-sm capitalize transition-colors ${
                  redirect === k
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent/50"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
