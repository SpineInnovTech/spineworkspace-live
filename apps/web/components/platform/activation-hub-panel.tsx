"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

export function ActivationHubPanel() {
  const [data, setData] = useState<ReadinessPayload | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "denied" | "error">("loading");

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
  }, []);

  if (state === "loading") {
    return <p className="text-sm text-muted-foreground">Loading activation readiness…</p>;
  }
  if (state === "denied") {
    return <p className="text-sm text-muted-foreground">Sign in to read activation readiness.</p>;
  }
  if (state === "error" || !data) {
    return <p className="text-sm text-muted-foreground">Activation readiness is unavailable.</p>;
  }

  return (
    <div className="space-y-6">
      {data.generatedAt && (
        <p className="text-xs text-muted-foreground">
          Evidence as of {new Date(data.generatedAt).toLocaleString()}
        </p>
      )}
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
          <p className="text-sm text-muted-foreground">No sources reported by Gateway evidence.</p>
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
