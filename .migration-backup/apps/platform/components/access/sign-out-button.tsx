"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@spineworkspace/design-system/primitives";
import { trackEvent } from "@/lib/analytics";
import { signOut } from "@/lib/api-client";
import { consoleLoginPath } from "@/lib/console-login";

export function SignOutButton({ compact = false, variant }: { compact?: boolean; variant?: "navigation" }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function handleSignOut() {
    setPending(true);
    setError(false);
    try {
      await signOut();
      trackEvent("sign_out_completed", {
        surface: "platform_console",
        location: variant ?? "button",
      });
      window.location.assign(consoleLoginPath());
    } catch {
      setPending(false);
      setError(true);
    }
  }

  if (variant === "navigation") {
    // The Figma Make shell's footer row: same action, quieter presentation.
    return (
      <div>
        <button type="button" onClick={handleSignOut} disabled={pending} className="mt-1 flex h-9 w-full items-center gap-2 rounded-sm px-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-60">
          <LockKeyhole className="size-4" aria-hidden="true" />
          {pending ? "Signing out…" : "Sign out"}
        </button>
        {error ? <p role="alert" className="px-2 pt-1 text-xs leading-5 text-destructive">Sign-out could not be confirmed. Try again.</p> : null}
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-2" : "mt-3 space-y-2"}>
      <Button type="button" variant={compact ? "ghost" : "outline"} onClick={handleSignOut} disabled={pending} className={compact ? "h-auto w-full justify-start px-3 py-2 text-destructive" : "text-destructive"}>
        {pending ? "Signing out…" : "Sign out of the Console"}
      </Button>
      {error ? <p role="alert" className={compact ? "px-3 pb-2 text-sm leading-6 text-destructive" : "text-sm leading-6 text-destructive"}>Sign-out could not be confirmed. Try again.</p> : null}
    </div>
  );
}
