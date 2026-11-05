"use client";

import Link from "next/link";
import { ArrowRight, Clock, Network } from "lucide-react";
import { Badge } from "@spineworkspace/design-system/components/ui/badge";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@spineworkspace/design-system/components/ui/card";

import type { SharedConnection } from "@/lib/api-client";

const statusVariant: Record<SharedConnection["status"], "default" | "secondary" | "destructive"> = {
  connected: "default",
  error: "destructive",
  revoked: "secondary",
};

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function OverviewConnections({
  connections,
  isLoading,
  error,
}: {
  connections: SharedConnection[];
  isLoading: boolean;
  error: Error | null;
}) {
  const recent = [...connections]
    .sort((a, b) => new Date(b.connectedAt).getTime() - new Date(a.connectedAt).getTime())
    .slice(0, 5);

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Network className="size-4 text-muted-foreground" aria-hidden />
          Shared connections
        </CardTitle>
        <CardDescription>One grant per provider, reused by every app in this workspace</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading connections…</p>
        ) : error ? (
          <p className="text-sm text-muted-foreground" role="status">
            Connections are unavailable right now ({error.message}).
          </p>
        ) : recent.length === 0 ? (
          <div className="rounded-md border border-dashed border-border px-3 py-6 text-center">
            <p className="text-sm font-medium">No connections yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Connect a provider once and every SpineWorkspace app reuses it.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {recent.map((connection) => (
              <li
                key={connection.provider}
                className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2.5"
              >
                <span className="min-w-0 flex-1 text-sm">
                  <span className="font-medium capitalize">{connection.provider.replace(/-/g, " ")}</span>{" "}
                  <span className="text-muted-foreground">
                    via {connection.authType} · used by {connection.usedByApps.join(", ") || "no apps"}
                  </span>
                </span>
                <Badge variant={statusVariant[connection.status]} className="text-[10px] capitalize">
                  {connection.status}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" aria-hidden />
                  <time dateTime={connection.connectedAt}>{formatWhen(connection.connectedAt)}</time>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/platform/integration-manager">
              Manage integrations
              <ArrowRight className="ml-1 size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
