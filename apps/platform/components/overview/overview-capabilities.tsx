"use client";

import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { Badge } from "@spineworkspace/design-system/components/ui/badge";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@spineworkspace/design-system/components/ui/card";

import type { DiscoveryState } from "@/lib/hooks/use-discovery";
import type { WorkspaceDiscoveryProjection } from "@/lib/api-client";
import { describeDiscoveryState } from "./overview-stats";

type Capability = WorkspaceDiscoveryProjection["capabilities"][number];

const reasonLabel: Record<NonNullable<Capability["reason"]>, string> = {
  entitlement: "Requires upgrade",
  role: "Requires elevated role",
  "feature-flag": "Not rolled out",
  maintenance: "Under maintenance",
};

export function OverviewCapabilities({
  discovery,
  discoveryState,
}: {
  discovery: WorkspaceDiscoveryProjection | null;
  discoveryState: DiscoveryState;
}) {
  const ready = discoveryState === "ready" && discovery !== null;
  const capabilities = ready ? discovery.capabilities : [];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Zap className="size-4 text-muted-foreground" aria-hidden />
          Capabilities
        </CardTitle>
        <CardDescription>Resolved by workspace discovery for your role and entitlement</CardDescription>
      </CardHeader>
      <CardContent>
        {!ready ? (
          <p className="text-sm text-muted-foreground" role="status">
            {describeDiscoveryState(discoveryState)}
          </p>
        ) : capabilities.length === 0 ? (
          <div className="rounded-md border border-dashed border-border px-3 py-6 text-center">
            <p className="text-sm font-medium">No capabilities resolved</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Discovery returned an empty capability set for this workspace.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {capabilities.map((cap) => (
              <li
                key={cap.id}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2"
              >
                <span className="text-sm font-medium">{cap.label}</span>
                <Badge variant={cap.enabled ? "default" : "secondary"} className="text-[10px]">
                  {cap.enabled ? "Enabled" : cap.reason ? reasonLabel[cap.reason] : "Disabled"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
        <Button variant="ghost" size="sm" className="mt-3" asChild>
          <Link href="/platform/capability-manager">
            Manage capabilities
            <ArrowRight className="ml-1 size-3.5" aria-hidden />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
