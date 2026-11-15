"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConnectHostDrawer } from "@/components/platform/connect-host-drawer";

/**
 * Legacy connector catalog. It no longer starts Spine-owned OAuth.
 * Tool connections are host-delegated or managed.
 */
export function IntegrationsView() {
  const [open, setOpen] = useState(false);
  const [activationMessage, setActivationMessage] = useState<string | null>(null);

  const requestManagedActivation = async () => {
    setActivationMessage(null);
    try {
      const response = await fetch("/api/connectors/managed-activation", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider: "unspecified" }),
      });
      const payload = (await response.json().catch(() => ({}))) as { detail?: string; state?: string };
      setActivationMessage(
        payload.detail ||
          (payload.state === "activation_required"
            ? "No managed provider consent path is configured."
            : "Managed activation did not return a configured consent path."),
      );
    } catch {
      setActivationMessage("Managed activation is unavailable. Link a host instead.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Connections</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          SpineWorkspace does not connect tools with its own OAuth apps. Link the AI host that
          already has the tool, or use a managed connection when one is configured.
        </p>
      </div>
      <nav aria-label="Connection Fabric" className="grid gap-3 sm:grid-cols-2">
        {[
          ["Host Connections", "Discover a connection the host already has, then consent it."],
          ["Direct Connections", "Used only when no host connection exists."],
          ["ConnectionBindings", "Provider identity, consent, scopes, health, and revocation."],
          ["Workspace Connections", "The workspace grant that references one ConnectionBinding."],
        ].map(([title, detail]) => (
          <div key={title} className="rounded-lg border border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
          </div>
        ))}
      </nav>
      <Card>
        <CardHeader>
          <CardTitle>Link a host</CardTitle>
          <CardDescription>
            The host owns the credential. Linking shows what the host reports. It does not copy
            tokens or make every host tool eligible.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button type="button" onClick={() => setOpen(true)}>Link a host</Button>
          <Button type="button" variant="outline" onClick={() => void requestManagedActivation()}>
            Check managed availability
          </Button>
        </CardContent>
      </Card>
      {activationMessage ? (
        <p className="rounded-lg border border-border bg-secondary px-4 py-3 text-sm text-foreground" role="status">
          {activationMessage}
        </p>
      ) : null}
      <ConnectHostDrawer open={open} onOpenChange={setOpen} />
    </div>
  );
}
