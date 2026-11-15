"use client";

import { useState } from "react";
import { Button } from "@spineworkspace/design-system/primitives";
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
      <Button type="button" variant={compact ? "ghost" : "outline"} onClick={handleSignOut} disabled={pending} className={compact ? "h-auto w-full justify-start px-3 py-2 text-destructive" : "text-destructive"}>
        {pending ? "Signing out…" : "Sign out of this browser"}
      </Button>
      {error ? <p role="alert" className={compact ? "px-3 pb-2 text-sm leading-6 text-destructive" : "text-sm leading-6 text-destructive"}>Sign-out could not be confirmed. Try again.</p> : null}
    </div>
  );
}
