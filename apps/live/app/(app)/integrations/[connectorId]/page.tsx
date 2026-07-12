"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, Waypoints } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { StatusBadge } from "@/components/patterns/status-badge";
import { PipelineStageTracker } from "@/components/patterns/pipeline-stage-tracker";
import { CapabilityBadges } from "@/components/patterns/capability-badges";
import { seedConnections, seedConnectors } from "@/lib/data/seed/connectors";
import { buildPipelineRun, pipelineStageOrder } from "@/lib/data/seed/pipeline";
import { connectionStatusMeta } from "@/lib/status-tone";
import { connectionPathMeta } from "@/lib/connection-paths";
import { formatRelativeTime } from "@/lib/format";
import type { ConnectionStatus } from "@/lib/data/types";

type AuthPhase = "idle" | "connecting" | "authorizing" | "discovering" | "done";

const authStages: { id: AuthPhase; label: string }[] = [
  { id: "connecting", label: "Connect" },
  { id: "authorizing", label: "Authorize" },
  { id: "discovering", label: "Discover" },
];

export default function ConnectionDetailPage() {
  const params = useParams<{ connectorId: string }>();
  const router = useRouter();
  const connector = seedConnectors.find((c) => c.id === params.connectorId);
  const existingConnection = seedConnections.find((c) => c.connectorId === params.connectorId);

  const [phase, setPhase] = useState<AuthPhase>(existingConnection ? "done" : "idle");
  const [status, setStatus] = useState<ConnectionStatus>(existingConnection?.status ?? "not_connected");

  const pipelineRun = useMemo(() => {
    if (!connector) return null;
    return buildPipelineRun(existingConnection?.id ?? `preview_${connector.id}`, connector.id, phase === "done" ? pipelineStageOrder.length : 0);
  }, [connector, existingConnection, phase]);

  if (!connector) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-center">
        <p className="text-muted-foreground">Connector not found.</p>
        <Link href="/marketplace" className="mt-4 inline-block text-sm text-primary">Back to marketplace</Link>
      </div>
    );
  }

  async function runAuthorizationFlow() {
    setStatus("authorizing");
    setPhase("connecting");
    await new Promise((r) => setTimeout(r, 600));
    setPhase("authorizing");
    await new Promise((r) => setTimeout(r, 700));
    setPhase("discovering");
    await new Promise((r) => setTimeout(r, 700));
    setPhase("done");
    setStatus("hydrating");
  }

  const statusMeta = connectionStatusMeta[status];
  const isConnected = phase === "done";

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <button onClick={() => router.push("/integrations")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground w-fit">
        <ArrowLeft className="size-3.5" /> Back to Integration Manager
      </button>

      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <ConnectorIcon token={connector.logoToken} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-semibold text-foreground">{connector.name}</h1>
                <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {connectionPathMeta[connector.connectionPath].label}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{connector.description}</p>
            </div>
          </div>
          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
        </div>

        <p className="mt-4 text-xs text-muted-foreground">{connectionPathMeta[connector.connectionPath].description}</p>
        <CapabilityBadges capabilities={connector.capabilities} className="mt-5" />
      </Card>

      {!isConnected && (
        <Card className="p-6">
          <h2 className="font-semibold text-foreground">Authorize connection</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Credentials and scope grants are vaulted behind platform contracts. This surface only orchestrates the user journey.
          </p>

          <div className="mt-6 flex items-center justify-center gap-6 py-4">
            {authStages.map((stage, i) => {
              const stageIndex = authStages.findIndex((s) => s.id === phase);
              const state = phase === "idle" ? "pending" : i < stageIndex ? "complete" : i === stageIndex ? "active" : "pending";
              return (
                <div key={stage.id} className="flex items-center gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={
                        state === "complete"
                          ? "flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground"
                          : state === "active"
                          ? "flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary ring-2 ring-primary/40"
                          : "flex size-10 items-center justify-center rounded-full border-2 border-border text-muted-foreground"
                      }
                    >
                      {state === "complete" ? <Check className="size-4" /> : state === "active" ? <Loader2 className="size-4 animate-spin" /> : i + 1}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{stage.label}</span>
                  </div>
                  {i < authStages.length - 1 && <div className="h-0.5 w-10 bg-border" />}
                </div>
              );
            })}
          </div>

          <Button className="w-full gap-2" onClick={runAuthorizationFlow} disabled={phase !== "idle"}>
            {phase !== "idle" ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
            {phase === "idle" ? `Connect ${connector.name}` : "Authorizing…"}
          </Button>
        </Card>
      )}

      {isConnected && (
        <>
          <Card className="p-6">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Check className="size-4" />
              <span className="text-sm font-medium">Connected {existingConnection?.connectedAt && `· ${formatRelativeTime(existingConnection.connectedAt)}`}</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-muted-foreground">Account</dt>
                <dd className="font-medium text-foreground">{existingConnection?.accountLabel ?? "New authorization"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Health</dt>
                <dd className="font-medium capitalize text-foreground">{existingConnection?.health ?? "healthy"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Scopes granted</dt>
                <dd className="font-medium text-foreground">{(existingConnection?.scopesGranted ?? connector.capabilities).length}</dd>
              </div>
            </dl>
          </Card>

          {pipelineRun && (
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <Waypoints className="size-4" />
                  Pipeline hydration
                </div>
                <Link href="/pipeline">
                  <Button size="sm" variant="outline" className="gap-1.5">View full pipeline <ArrowRight className="size-3.5" /></Button>
                </Link>
              </div>
              <div className="mt-6 overflow-x-auto pb-2">
                <div className="min-w-[560px]">
                  <PipelineStageTracker stages={pipelineRun.stages} compact />
                </div>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
