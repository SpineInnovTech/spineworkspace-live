"use client";

import { useLayoutEffect, useState } from "react";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { Account360View } from "@/components/workbench/account-360";
import type { AccountWorkbenchResult } from "@/lib/account-workbench";

function readInjectedProjection(): WorkbenchProjection | null {
  if (typeof window === "undefined") return null;
  const candidate = (window as { __WORKBENCH_PROJECTION__?: WorkbenchProjection })
    .__WORKBENCH_PROJECTION__;
  return candidate && typeof candidate === "object" ? candidate : null;
}

/**
 * Renders the server-compiled account projection immediately. A Playwright
 * fixture replaces it only after hydration, and only when one was injected.
 */
export function AccountDeepLink({ initial }: { accountId: string; initial: AccountWorkbenchResult }) {
  const [override, setOverride] = useState<WorkbenchProjection | null>(null);

  useLayoutEffect(() => {
    const injected = readInjectedProjection();
    if (injected) setOverride(injected);
  }, []);

  if (override) return <Account360View projection={override} />;
  if (initial.status === "ready") return <Account360View projection={initial.projection} />;

  const title = initial.status === "forbidden" ? "Access denied" : "Account projection unavailable";
  return (
    <section
      role="status"
      aria-label={title}
      className="mx-auto flex min-h-[360px] max-w-3xl flex-col justify-center gap-5 px-6 py-12 sm:px-12"
    >
      <div className="max-w-xl border-l-2 border-primary pl-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{initial.message}</p>
      </div>
      {initial.status === "forbidden" ? (
        <div className="pl-6">
          <a
            href="/workspace/home"
            className="inline-flex min-h-10 items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Go to Home
          </a>
        </div>
      ) : null}
    </section>
  );
}
