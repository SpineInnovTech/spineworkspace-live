"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";

interface NeonSignInProps {
  next?: string;
  mode?: "sign-in" | "sign-up";
}

/**
 * Product sign-in. Credentials are posted to the same-origin Neon Auth route,
 * which verifies the issuer JWT and sets the httpOnly iw_session cookie.
 */
export function NeonSignIn({ next, mode = "sign-in" }: NeonSignInProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/neon/sign-in", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, name, mode, returnTo: next }),
      });
      const data = (await response.json().catch(() => null)) as { returnTo?: string; error?: string } | null;
      if (!response.ok) {
        setError(
          data?.error === "identity_not_configured"
            ? "Sign-in is temporarily unavailable."
            : "We couldn't open your workspace. Check your email and password."
        );
        setPending(false);
        return;
      }
      router.replace(data?.returnTo || next || "/workspace");
    } catch {
      setError("Could not reach the workspace session service.");
      setPending(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void onSubmit(event)}>
      {error ? (
        <div role="alert" className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : null}
      {mode === "sign-up" ? (
        <label className="block text-sm">
          Name
          <input
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
            value={name}
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
      ) : null}
      <label className="block text-sm">
        Email
        <input
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="block text-sm">
        Password
        <input
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2"
          type="password"
          required
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {mode === "sign-up" ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
