"use client";

import type { ConnectedEcosystemWorkContext } from "@spineworkspace/contracts";
import { ActivationHubSurface } from "@/components/platform/activation-hub-surface";

/**
 * Bench readiness inside Connected Ecosystem — not a sidebar destination.
 * Shown only after the user has locked into Work (active context), similar to
 * IDE configuration that appears inside the project ecosystem, not on first login.
 */
export function EcosystemActivationBench({
  workContext,
}: {
  workContext: ConnectedEcosystemWorkContext | undefined;
}) {
  if (workContext?.state !== "active") {
    return null;
  }

  return (
    <section aria-label="Bench readiness" className="space-y-2">
      <div>
        <h2 className="text-sm font-medium">Bench readiness</h2>
        <p className="text-xs text-muted-foreground">
          Discovered bindings and gaps for this Work context — optional, like settings inside the
          bench.
        </p>
      </div>
      <ActivationHubSurface variant="ecosystem" />
    </section>
  );
}
