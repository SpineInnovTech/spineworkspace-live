"use client";

import { useState } from "react";
import { Link2, Loader2, Unplug } from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { connectProvider, disconnectProvider, useSharedConnections } from "@/lib/api-client";
import { getConfig } from "@/lib/env";

/**
 * Shared connections: one grant per provider for the whole workspace.
 * Any app that needs Salesforce reuses the connection made here — a user
 * never authorizes the same provider twice.
 */
export function SharedConnectionsPanel() {
  const { data, isLoading, error: loadError } = useSharedConnections();
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const config = getConfig();
  const enabledProviders = config.connectors.enabledConnectors;
  const connections = data?.connections ?? [];
  const connectedIds = new Set(connections.map((c) => c.provider));
  const availableProviders = enabledProviders.filter((id) => !connectedIds.has(id));

  async function handleConnect(provider: string) {
    setBusyProvider(provider);
    setError(null);
    try {
      await connectProvider(provider, "platform");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect");
    } finally {
      setBusyProvider(null);
    }
  }

  async function handleDisconnect(provider: string) {
    setBusyProvider(provider);
    setError(null);
    try {
      await disconnectProvider(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to disconnect");
    } finally {
      setBusyProvider(null);
    }
  }

  function displayName(id: string): string {
    const connector = config.connectors.defaults[id];
    return connector?.name ?? id.replace(/-/g, " ");
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <Link2 className="size-4 text-muted-foreground" aria-hidden />
        <h2 className="text-sm font-medium">Shared connections</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Connect an app once and every SpineWorkspace surface — platform, web, agents — reuses the
        same connection. No duplicate grants.
      </p>

      {error && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2">
        {isLoading && <p className="text-xs text-muted-foreground">Loading connections…</p>}
        {!isLoading && loadError && (
          <p role="alert" className="text-xs text-destructive">
            {loadError instanceof Error ? loadError.message : "Could not load connections."}
          </p>
        )}
        {!isLoading && !loadError && connections.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Nothing connected yet. Connect a provider below to share it across all apps.
          </p>
        )}
        {connections.map((connection) => (
          <div
            key={connection.provider}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-3">
              <BrandLogo id={connection.provider} name={displayName(connection.provider)} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium capitalize">
                  {displayName(connection.provider)}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {connection.authType === "oauth" ? "OAuth" : "API key"}
                  {" · shared with "}
                  {connection.usedByApps.join(", ")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleDisconnect(connection.provider)}
              disabled={busyProvider === connection.provider}
              className="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
            >
              {busyProvider === connection.provider ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : (
                <Unplug className="size-3.5" aria-hidden />
              )}
              Disconnect
            </button>
          </div>
        ))}
      </div>

      {availableProviders.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs font-medium text-muted-foreground">Available to connect</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {availableProviders.map((provider) => (
              <button
                key={provider}
                type="button"
                onClick={() => handleConnect(provider)}
                disabled={busyProvider === provider}
                className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium capitalize hover:bg-muted disabled:opacity-50"
              >
                {busyProvider === provider ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                ) : (
                  <Link2 className="size-3.5" aria-hidden />
                )}
                {displayName(provider)}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
