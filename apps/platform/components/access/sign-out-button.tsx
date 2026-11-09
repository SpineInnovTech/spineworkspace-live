"use client";

import { useState } from "react";
import { signOut } from "@/lib/api-client";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleSignOut() {
    setPending(true);
    setError(false);
    try {
      await signOut();
      window.location.assign("/");
    } catch {
      setPending(false);
      setError(true);
    }
  }

  return (
    <div className="mt-3 space-y-2">
      <button type="button" onClick={handleSignOut} disabled={pending} className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50">
        {pending ? "Signing out…" : "Sign out of this browser"}
      </button>
      {error ? <p role="alert" className="text-sm text-destructive">Sign-out could not be confirmed. Try again.</p> : null}
    </div>
  );
}
