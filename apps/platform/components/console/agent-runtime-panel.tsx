"use client";

import useSWR from "swr";
import { Banner, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { parseAgentRuntimeStatus, type AgentRuntimeStatusEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

async function read([path, scope]: [string, string]): Promise<AgentRuntimeStatusEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "runtime_unavailable"
    );
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    (body as { scope?: unknown }).scope !== scope ||
    !("data" in body)
  )
    throw new Error("runtime_scope_unavailable");
  const data = parseAgentRuntimeStatus((body as { data?: unknown }).data);
  if (!data) throw new Error("runtime_evidence_invalid");
  return data;
}

function checkTone(state: string): "success" | "warning" | "danger" | "neutral" {
  if (state === "connected" || state === "available" || state === "ok" || state === "healthy") return "success";
  if (state === "degraded" || state === "stale") return "warning";
  if (state === "unreachable" || state === "missing" || state === "missing_binding") return "danger";
  return "neutral";
}

/**
 * The Agent Runtime's own health read, relayed by the Gateway. Every row is a raw runtime state; the
 * panel never upgrades a check and never shows capacity the runtime did not report.
 */
export function AgentRuntimePanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/runtime/status", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
    refreshInterval: 30_000,
  });
  const data = readState.error ? undefined : readState.data;

  return (
    <div className="space-y-4">
      {readState.error ? (
        <Banner variant="warning" title="Agent Runtime unavailable">
          The runtime&apos;s own health read could not be verified. No binding, capacity or execution state is shown.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading agent runtime health…</p>
      ) : null}
      {data ? (
        <Panel
          title="Runtime health"
          description="The iw-agent-runtime worker's own /health read, relayed by the Gateway with your verified session. A check is exactly what the runtime reported."
        >
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone={data.state === "ok" ? "success" : "danger"}>
              {data.state === "ok" ? "healthy" : "degraded"}
            </StatusPill>
            <span className="text-sm leading-6">{data.service} · {data.environment}</span>
            <span className="text-sm leading-6 text-muted-foreground">
              checked {new Date(data.observedAt).toLocaleString("en-US")}
            </span>
          </div>
          {data.note ? <p className="mt-3 text-sm leading-6 text-muted-foreground">{data.note}</p> : null}
          {data.checks.length ? (
            <ul className="mt-4 space-y-2">
              {data.checks.map((check) => (
                <li
                  key={check.name}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-sm leading-6 shadow-sm"
                >
                  <span className="font-medium">{check.name}</span>
                  <StatusPill tone={checkTone(check.state)}>{check.state.replace(/_/g, " ")}</StatusPill>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              The runtime reported no binding or store checks.
            </p>
          )}
        </Panel>
      ) : null}
    </div>
  );
}
