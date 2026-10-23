"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

/**
 * Readiness data — fetches the platform's persisted activation projection
 * via the app-local /api/readiness forwarder. Absence of a report renders
 * honest "pending / not reported" states; nothing is fabricated.
 */

export interface ReadinessStage {
  id: string;
  label: string;
  status: "complete" | "in-progress" | "blocked" | "pending";
  detail: string;
}

export interface DiscoveredSource {
  id: string;
  name: string;
  kind: string;
  via: string;
  status: "inherited" | "available" | "requires-auth";
}

interface ReadinessData {
  stages: ReadinessStage[];
  discoveredSources: DiscoveredSource[];
  source: "persisted" | "unauthenticated" | "not_reported";
}

const FALLBACK: ReadinessData = {
  stages: [
    { id: "authentication", label: "Authentication", status: "pending", detail: "Not reported." },
    { id: "provider-workspace", label: "Provider Workspace", status: "pending", detail: "Not reported." },
    { id: "spine-binding", label: "Spine Binding", status: "pending", detail: "Not reported." },
    { id: "schema-validation", label: "Schema Validation", status: "pending", detail: "Not reported." },
    { id: "initial-sync", label: "Initial Sync", status: "pending", detail: "Not reported." },
    { id: "operational", label: "Operational", status: "pending", detail: "Not reported." },
  ],
  discoveredSources: [],
  source: "not_reported",
};

export function useReadiness(): { data: ReadinessData; loading: boolean } {
  const [data, setData] = useState<ReadinessData>(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/activation/readiness", { cache: "no-store" });
        const body = await res.json().catch(() => null) as Partial<ReadinessData> | null;
        if (!cancelled && res.ok && Array.isArray(body?.stages)) {
          setData({
            stages: body.stages,
            discoveredSources: Array.isArray(body.discoveredSources)
              ? body.discoveredSources
              : [],
            source: body.source === "persisted" ? "persisted" : "not_reported",
          });
        }
      } catch {
        // keep fallback — honest not-reported state
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading };
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function ReadinessStageList({ stages }: { stages: ReadinessStage[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {stages.map((r) => (
        <li
          key={r.id}
          className="flex items-start gap-3 rounded-md border border-border px-3 py-2.5"
        >
          <span
            className={cx(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
              r.status === "complete" && "border-primary bg-primary text-primary-foreground",
              r.status === "in-progress" &&
                "border-[color:var(--oa-info)] text-[color:var(--oa-info)]",
              r.status === "blocked" &&
                "border-[color:var(--oa-destructive)] text-[color:var(--oa-destructive)]",
              r.status === "pending" && "border-border text-muted-foreground"
            )}
          >
            {r.status === "complete" ? <Check className="h-3 w-3" aria-hidden /> : r.label[0]}
          </span>
          <div>
            <p className="text-sm font-medium">{r.label}</p>
            <p className="text-xs text-muted-foreground">{r.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ReadinessPanel() {
  const { data, loading } = useReadiness();
  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {data.source !== "persisted" ? (
        <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
          Readiness has not been reported for this session — stages show pending until the
          platform reports persisted evidence.
        </p>
      ) : null}
      <ReadinessStageList stages={data.stages} />
    </div>
  );
}

export function DiscoveredSourceList({ sources }: { sources: DiscoveredSource[] }) {
  if (sources.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground">
        No sources have been reported yet — connect a host or provider to populate this list.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {sources.map((s) => (
        <li
          key={s.id}
          className="flex items-center justify-between rounded-md border border-border px-3 py-2.5 text-sm"
        >
          <div>
            <p className="font-medium">{s.name}</p>
            <p className="text-xs text-muted-foreground">
              {s.kind} · via {s.via}
            </p>
          </div>
          <span
            className={cx(
              "rounded-md border px-2 py-0.5 text-xs font-medium",
              s.status === "inherited" && "border-primary/40 bg-primary/10 text-primary",
              s.status === "available" &&
                "border-[color:var(--oa-success)]/40 bg-[color:var(--oa-success)]/10 text-[color:var(--oa-success)]",
              s.status === "requires-auth" &&
                "border-[color:var(--oa-warning)]/40 bg-[color:var(--oa-warning)]/10 text-[color:var(--oa-warning)]"
            )}
          >
            {s.status === "inherited"
              ? "Inherited"
              : s.status === "available"
                ? "Available"
                : "Requires auth"}
          </span>
        </li>
      ))}
    </ul>
  );
}
