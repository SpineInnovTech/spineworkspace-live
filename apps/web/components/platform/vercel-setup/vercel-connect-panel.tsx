"use client";

import { ProviderAuthorizationPanel } from "@/components/connections/provider-authorization-panel";

export function VercelConnectPanel() {
  return (
    <section id="vercel-connect" aria-label="Provider connections" className="space-y-3 border-t border-border pt-6">
      <p className="text-sm text-muted-foreground">
        After provider authorization, you’ll return to Connections.
      </p>
      <ProviderAuthorizationPanel />
    </section>
  );
}
