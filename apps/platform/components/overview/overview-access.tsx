"use client";

import Link from "next/link";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@spineworkspace/design-system/components/ui/card";

import type { ApiKeySummary } from "@/lib/api-client";

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function OverviewAccess({
  keys,
  isLoading,
  error,
}: {
  keys: ApiKeySummary[];
  isLoading: boolean;
  error: Error | null;
}) {
  const active = keys.filter((key) => !key.revokedAt);
  const lastUsed = active
    .map((key) => key.lastUsedAt)
    .filter((value): value is string => Boolean(value))
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <ShieldCheck className="size-4 text-muted-foreground" aria-hidden />
          API access
        </CardTitle>
        <CardDescription>Machine credentials issued for this workspace</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading API keys…</p>
        ) : error ? (
          <p className="text-sm text-muted-foreground" role="status">
            API keys are unavailable right now ({error.message}).
          </p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-3">
              <KeyRound className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {active.length === 0
                    ? "No active API keys"
                    : `${active.length} active ${active.length === 1 ? "key" : "keys"}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {keys.length - active.length > 0
                    ? `${keys.length - active.length} revoked`
                    : "Nothing revoked"}
                  {lastUsed ? ` · last used ${formatWhen(lastUsed)}` : " · never used"}
                </p>
              </div>
            </div>
          </div>
        )}
        <Button variant="ghost" size="sm" className="mt-3" asChild>
          <Link href="/platform/api-keys">
            Manage API keys
            <ArrowRight className="ml-1 size-3.5" aria-hidden />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
