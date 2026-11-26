import type { ReactNode } from "react";
import { Banner } from "@spineworkspace/design-system/primitives";
import { resolveOperatorForPage } from "@spineworkspace/operator-auth/server-session";

export const dynamic = "force-dynamic";

const HEADINGS: Record<string, string> = {
  UNAUTHENTICATED: "Operator authentication required",
  SESSION_EXPIRED: "Operator session expired",
  OPERATOR_AUTH_NOT_CONFIGURED: "Operator sign-in is not configured",
  OPERATOR_STORE_UNAVAILABLE: "Operator authority is unavailable",
  OPERATOR_GRANT_MISSING: "No operator grant",
};

/** Every Monitor page is read-only and operator-only; the server resolves the operator before anything renders. */
export default async function MonitorLayout({ children }: { children: ReactNode }) {
  const resolution = await resolveOperatorForPage();
  if (!resolution.ok) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-4 px-6 py-16">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Spine InnovTech · Monitor</p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">{HEADINGS[resolution.code] ?? "Access denied"}</h1>
        <Banner variant={resolution.status === 503 ? "warning" : "info"} title="Monitor is restricted to SpineWorkspace operators.">
          Monitor shows architecture, wiring and runtime evidence. It is read-only; privileged changes go through Admin.
        </Banner>
      </main>
    );
  }
  return <main className="min-h-screen">{children}</main>;
}
