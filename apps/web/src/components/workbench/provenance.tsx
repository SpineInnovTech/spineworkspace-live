"use client";

/**
 * Freshness and degradation primitives.
 *
 * An earlier revision of this file rendered a four-timestamp provenance model
 * the Gateway does not send. It now renders what discovery actually carries:
 * `continuity.freshness`, `continuity.lastHydratedAt`, the envelope `state`,
 * and the `errors` map naming inputs that failed.
 *
 * The discipline that survives the correction is the one that mattered: never
 * show an absence as a fact. An empty workspace and an unreachable one look
 * identical unless the surface says which it is.
 */

import type {
  ContinuityState,
  PlatformState,
  ResourceHealth,
} from "@/lib/workbench/contract";

// ─── Freshness ───────────────────────────────────────────────────────────────

const FRESHNESS_STYLE: Record<string, { dot: string; label: string }> = {
  fresh: { dot: "bg-emerald-500", label: "Fresh" },
  stale: { dot: "bg-amber-500", label: "Stale" },
};

function formatTimestamp(value: string | undefined): string {
  if (!value) return "never";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "unknown";
  return parsed.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function FreshnessBadge({ continuity }: { continuity: ContinuityState }) {
  const style = FRESHNESS_STYLE[continuity.freshness] ?? {
    dot: "bg-slate-300",
    label: continuity.freshness || "Unknown",
  };

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700"
      title={`Last hydrated ${formatTimestamp(continuity.lastHydratedAt)}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
      {style.label}
      {!continuity.contextAvailable && (
        <>
          <span className="text-slate-400">·</span>
          <span className="font-normal text-slate-500">no context yet</span>
        </>
      )}
    </span>
  );
}

// ─── Degradation ─────────────────────────────────────────────────────────────

/**
 * The envelope reports `degraded` on a 200 when some inputs failed. That is a
 * successful request carrying an incomplete answer, and the difference has to
 * reach the user — a count derived from an unavailable source is not wrong, it
 * is unfounded, and only the surface can say so.
 */
export function DegradedNotice({
  state,
  errors,
}: {
  state: PlatformState;
  errors: Array<[string, string]>;
}) {
  if (state !== "degraded" && errors.length === 0) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
    >
      <span aria-hidden className="mt-0.5 text-amber-600">
        &#9888;
      </span>
      <div>
        <p className="font-medium">Some of this workspace could not be resolved</p>
        <ul className="mt-1 space-y-0.5 text-amber-800">
          {errors.map(([key, reason]) => (
            <li key={key}>
              <span className="font-medium">{key}</span> — {reason}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Health ──────────────────────────────────────────────────────────────────

const HEALTH_STYLE: Record<ResourceHealth, string> = {
  healthy: "bg-emerald-500",
  degraded: "bg-amber-500",
  unavailable: "bg-red-500",
};

export function HealthRow({
  health,
}: {
  health: Record<string, ResourceHealth>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
      {Object.entries(health).map(([name, status]) => (
        <span key={name} className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${HEALTH_STYLE[status]}`} aria-hidden />
          <span className="capitalize">{name}</span>
          <span className="text-slate-400">{status}</span>
        </span>
      ))}
    </div>
  );
}
