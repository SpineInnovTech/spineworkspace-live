"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";

interface PlatformHandoffSignInProps {
  title: string;
  subtitle?: string;
}

function HandoffInner({ title, subtitle }: PlatformHandoffSignInProps) {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const returnPath = pickReturnFromSearchParams(params) ?? "/workspace/my-work";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/neon/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, returnPath }),
      });
      const data = (await response.json().catch(() => null)) as { redirectTo?: string } | null;
      if (!response.ok || !data?.redirectTo) {
        setError("Sign-in failed. Check your email and password.");
        setPending(false);
        return;
      }
      window.location.href = data.redirectTo;
    } catch {
      setError("Could not reach the sign-in service.");
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-10">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <form className="flex flex-col gap-3" onSubmit={(event) => void onSubmit(event)}>
        <label className="text-sm">
          Email
          <input className="mt-1 w-full rounded-md border px-3 py-2" type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label className="text-sm">
          Password
          <input className="mt-1 w-full rounded-md border px-3 py-2" type="password" required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button type="submit" disabled={pending} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground disabled:opacity-60">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export function PlatformHandoffSignIn(props: PlatformHandoffSignInProps) {
  return (
    <Suspense fallback={null}>
      <HandoffInner {...props} />
    </Suspense>
  );
}
