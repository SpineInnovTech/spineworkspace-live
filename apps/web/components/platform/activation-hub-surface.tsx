"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { OperatingProfileSetup } from "@/components/platform/operating-profile-setup";
import { GoalsV1ScopeNote } from "@/components/platform/goals-v1-scope-note";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections-surface";

type Stage = {
  id: string;
  label: string;
  status: "complete" | "in-progress" | "blocked" | "pending";
  detail: string;
};

type DiscoveredSource = {
  id: string;
  name: string;
  kind: string;
  via: string;
  status: "inherited" | "available" | "requires-auth";
};

type ReadinessPayload = {
  stages: Stage[];
  discoveredSources: DiscoveredSource[];
  generatedAt?: string;
};

const STAGE_TONE: Record<Stage["status"], string> = {
  complete: "bg-emerald-500/10 text-emerald-700",
  "in-progress": "bg-amber-500/10 text-amber-800",
  blocked: "bg-red-500/10 text-red-700",
  pending: "bg-muted text-muted-foreground",
};

type ActivationHubSurfaceProps = {
  /** Embedded in Connected Ecosystem after bench lock-in — no duplicate nav chrome. */
  variant?: "standalone" | "ecosystem";
};

/** Optional bench UI — discovery evidence and gaps; never blocks My Work. */
export function ActivationHubSurface({ variant = "ecosystem" }: ActivationHubSurfaceProps) {
  const [data, setData] = useState<ReadinessPayload | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "denied" | "error">("loading");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/activation/readiness", { credentials: "include" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setState("denied");
          return;
        }
        if (!res.ok) {
          setState("error");
          return;
        }
        setData((await res.json()) as ReadinessPayload);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const progress = useMemo(() => {
    if (!data?.stages.length) return 0;
    const done = data.stages.filter((s) => s.status === "complete").length;
    return Math.round((done / data.stages.length) * 100);
  }, [data]);

  if (state === "loading") {
    return <p className="text-sm text-muted-foreground">Loading bench evidence…</p>;
  }
  if (state === "denied") {
    return <p className="text-sm text-muted-foreground">Sign in to view bench evidence.</p>;
  }
  if (state === "error" || !data) {
    return (
      <p className="text-sm text-muted-foreground">
        Bench evidence is unavailable. My Work stays open — retry here when you need it.
      </p>
    );
  }

  const hasOpenStages = data.stages.some((s) => s.status !== "complete");
  const operatingProfileStage = data.stages.find((s) => s.id === "operating-profile");
  const showProfileSetup = operatingProfileStage?.status !== "complete";
  const connections = resolveSharedConnectionsHref();

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Work does not depend on these stages. This panel shows what the host already holds and what
        is still missing — not a setup gate.
      </p>

      {variant === "standalone" ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" asChild size="sm">
            {connections.external ? (
              <a href={connections.href}>Integration Manager</a>
            ) : (
              <Link href={connections.href}>Integration Manager</Link>
            )}
          </Button>
          <Button variant="outline" asChild size="sm">
            <Link href="/platform/connector-marketplace">Connected Ecosystem</Link>
          </Button>
          <Button variant="ghost" asChild size="sm">
            <Link href="/workspace/setup">Guided workspace setup</Link>
          </Button>
        </div>
      ) : null}

      {data.generatedAt && (
        <p className="text-xs text-muted-foreground">
          Evidence as of {new Date(data.generatedAt).toLocaleString()}
        </p>
      )}

      {showProfileSetup ? (
        <OperatingProfileSetup onSaved={() => setRefreshKey((k) => k + 1)} />
      ) : (
        <GoalsV1ScopeNote />
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Bench evidence</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Progress value={progress} aria-label="Bench evidence progress" />
          <p className="text-xs text-muted-foreground">
            {data.stages.filter((s) => s.status === "complete").length} of {data.stages.length} stages
            reported complete
            {hasOpenStages ? " — open items are gaps, not blockers for My Work." : ""}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {data.stages.map((stage) => (
          <Card key={stage.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-medium">{stage.label}</CardTitle>
                <Badge variant="outline" className={STAGE_TONE[stage.status]}>
                  {stage.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{stage.detail}</CardContent>
          </Card>
        ))}
      </div>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Discovered sources</h3>
        {data.discoveredSources.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No sources reported yet — discovery may still be running in the background.
          </p>
        ) : (
          <ul className="divide-y rounded-md border">
            {data.discoveredSources.map((src) => (
              <li key={src.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                <span className="font-medium">{src.name}</span>
                <span className="text-xs text-muted-foreground">
                  {src.kind} · {src.via} · {src.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
