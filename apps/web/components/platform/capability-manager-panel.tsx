"use client";

import { useState } from "react";
import Link from "next/link";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import {
  approveWorkbenchCapabilityPlan,
  proposeWorkbenchCapability,
} from "@/lib/workbench/governed-capability-flow";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections-surface";

function McpPoolRuntimeLink() {
  const connections = resolveSharedConnectionsHref();
  return (
    <p className="text-sm text-muted-foreground">
      MCP Registry is the governed catalog under Capabilities. It registers servers, tools,
      mappings, health, and binding eligibility. Provider connect stays on{" "}
      {connections.external ? (
        <a href={connections.href} className="font-medium text-primary underline-offset-4 hover:underline">
          Integrations
        </a>
      ) : (
        <Link href={connections.href} className="font-medium text-primary underline-offset-4 hover:underline">
          Integrations
        </Link>
      )}
      .
    </p>
  );
}

export function CapabilityManagerPanel() {
  const { data, loading, error } = useConnectedEcosystem();
  const { toast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading authorized capability routes…</p>;
  }
  if (error) {
    return (
      <p className="text-sm text-muted-foreground">
        Capability evidence unavailable ({error.message}).
      </p>
    );
  }

  const routes = data.routes ?? [];

  async function handlePropose(capabilityId: string) {
    setBusyId(capabilityId);
    try {
      const result = await proposeWorkbenchCapability(capabilityId, {});
      const planId = result.plan?.id;
      if (!planId) {
        toast({ title: "No plan returned", description: "Gateway did not issue a capability plan." });
        return;
      }
      const approved = await approveWorkbenchCapabilityPlan(planId);
      toast({
        title: "Governed path",
        description: approved.status ?? "Plan submitted for governance review.",
      });
    } catch (e) {
      toast({
        title: "Capability plan failed",
        description: e instanceof Error ? e.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  }

  if (routes.length === 0) {
    return (
      <div className="space-y-3">
        <McpPoolRuntimeLink />
        <p className="text-sm text-muted-foreground">
          No activated capability routes reported for this tenant. Connect integrations via Activation
          Hub evidence first.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <McpPoolRuntimeLink />
      <p className="text-sm text-muted-foreground">
        Semantic capabilities from Gateway connected-ecosystem evidence. Actions use workbench
        invoke → govern → approve — never provider-direct execution.
      </p>
      <ul className="divide-y rounded-md border">
        {routes.map((route) => (
          <li key={route.capabilityId} className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">{route.capabilityId}</p>
              <p className="text-xs text-muted-foreground">
                {route.provider} · health {route.health.state}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busyId === route.capabilityId}
              onClick={() => void handlePropose(route.capabilityId)}
            >
              Propose plan
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
