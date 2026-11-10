"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banner, Button, EmptyState, Panel, PlatformBadge } from "@spineworkspace/design-system";
import {
  runStatusLabel,
  runStatusTone,
  type ActivationRunSummary,
} from "../lib/activation-types";

const SOURCE_KINDS = [
  { id: "connector", label: "Connector" },
  { id: "host", label: "Host" },
  { id: "provider", label: "Provider" },
] as const;

function formatTimestamp(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().replace("T", " ").slice(0, 16);
}

export function StartRunForm({ canStart }: { canStart: boolean }) {
  const router = useRouter();
  const [sourceKind, setSourceKind] = useState<string>("connector");
  const [sourceRef, setSourceRef] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!canStart) {
    return (
      <Banner variant="info" title="Read-only access">
        Starting an activation run requires workspace authority (owner or admin). You can follow
        existing runs below.
      </Banner>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/activation/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceKind, sourceRef }),
      });
      const body = (await response.json().catch(() => null)) as
        | { run?: { runId: string }; error?: string }
        | null;
      if (!response.ok || !body?.run) {
        setError(body?.error ?? `activation_start_failed_${response.status}`);
        return;
      }
      router.push(`/activation/runs/${body.run.runId}`);
    } catch {
      setError("activation_start_unreachable");
    } finally {
      setPending(false);
    }
  }

  return (
    <Panel
      title="Start an activation run"
      description="One run per connection. Each step records its own evidence and can be retried from where it stopped."
    >
      <form onSubmit={submit} className="flex flex-col gap-4 px-4 py-4">
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Source kind</span>
            <select
              value={sourceKind}
              onChange={(event) => setSourceKind(event.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            >
              {SOURCE_KINDS.map((kind) => (
                <option key={kind.id} value={kind.id}>
                  {kind.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">Source reference</span>
            <input
              value={sourceRef}
              onChange={(event) => setSourceRef(event.target.value)}
              required
              maxLength={512}
              placeholder="The connection this run activates"
              className="h-9 rounded-md border border-border bg-background px-2 text-sm"
            />
            <span className="text-xs text-muted-foreground">
              Discovery reports which sources this tenant actually authorizes; this reference names
              the one you intend to activate.
            </span>
          </label>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-[color:var(--iw-danger)]">
            {error}
          </p>
        ) : null}
        <div>
          <Button type="submit" disabled={pending || sourceRef.trim().length === 0}>
            {pending ? "Starting…" : "Start run"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export function RunList({ runs }: { runs: ActivationRunSummary[] }) {
  if (runs.length === 0) {
    return (
      <EmptyState
        title="No activation runs yet"
        description="Start a run above. Nothing is reported as active until verification reads the persisted record back."
      />
    );
  }

  return (
    <Panel title="Activation runs" description="Most recent first.">
      <ul className="divide-y divide-border">
        {runs.map((run) => (
          <li key={run.runId}>
            <Link
              href={`/activation/runs/${run.runId}`}
              className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-accent/40"
            >
              <PlatformBadge variant={runStatusTone(run.status)}>
                {runStatusLabel(run.status)}
              </PlatformBadge>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {run.sourceRef}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {run.sourceKind}
                  </span>
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {run.failure
                    ? `${run.failure.code} — ${run.failure.message}`
                    : `Current step: ${run.currentStep}`}
                </p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>{formatTimestamp(run.updatedAt)}</p>
                {run.configVersion !== null ? <p>config v{run.configVersion}</p> : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
