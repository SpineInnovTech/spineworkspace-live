"use client";

import { ProviderAuthorizationPanel } from "@/components/connections/provider-authorization-panel";

/**
 * Keep the onboarding and agent entry points on the same verified connection flow.
 * Existing callers may supply returnTo, but provider callbacks remain server-owned.
 */
export function ConnectorMarketplace(_props: { returnTo?: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        After provider authorization, you’ll return to Connections.
      </p>
      <ProviderAuthorizationPanel />
    </div>
  );
}
