"use client";

import { useEffect, useState } from "react";
import { Button, LogoMark, Panel } from "@spineworkspace/design-system/primitives";

import { currentBrowserPath, replaceBrowserLocation } from "@/lib/browser-navigation";
import { consoleLoginPath } from "@/lib/console-login";

/**
 * Rendered when a request has no Console session. The Console has its own
 * administrator sign-in (ADR-2026-11-20-01); the page the person asked for is
 * kept as the return path.
 */
export function SignInGate() {
  const [destination, setDestination] = useState(consoleLoginPath());
  useEffect(() => {
    const target = consoleLoginPath(currentBrowserPath());
    setDestination(target);
    replaceBrowserLocation(target);
  }, []);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex items-center gap-2">
          <LogoMark size="sm" />
          <div className="leading-none">
            <p className="text-sm font-semibold leading-6 tracking-tight">SpineWorkspace</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Platform Console
            </p>
          </div>
        </div>
        <Panel title="Sign in required" description="The Platform Console needs an administrator sign-in.">
          <Button asChild>
            <a href={destination}>Sign in</a>
          </Button>
        </Panel>
      </div>
    </main>
  );
}
