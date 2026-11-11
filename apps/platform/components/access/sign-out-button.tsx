"use client";

import { useState } from "react";
import { signOut } from "@/lib/api-client";

export function SignOutButton({ compact = false }: { compact?: boolean }) {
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
    <div className={compact ? "space-y-2" : "mt-3 space-y-2"}>
      <button type="button" onClick={handleSignOut} disabled={pending} className={compact ? "w-full px-3 py-2 text-left text-sm text-destructive hover:bg-accent disabled:opacity-50" : "rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"}>
        {pending ? "Signing out…" : "Sign out of this browser"}
      </button>
      {error ? <p role="alert" className={compact ? "px-3 pb-2 text-sm text-destructive" : "text-sm text-destructive"}>Sign-out could not be confirmed. Try again.</p> : null}
    </div>
  );
}
