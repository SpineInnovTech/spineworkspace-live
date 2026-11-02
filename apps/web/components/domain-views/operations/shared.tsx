"use client";

import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";

export const NOT_AVAILABLE = "Not available";

const STALE_MS = 60 * 60 * 1000;

const SEVERITY_RANK: Record<AuthorizedSignal["severity"], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function metadataText(entity: AuthorizedSpineEntity, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = entity.metadata[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return null;
}

export function metadataNumber(entity: AuthorizedSpineEntity, ...keys: string[]): number | null {
  for (const key of keys) {
    const value = entity.metadata[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return null;
}

export function metadataList(entity: AuthorizedSpineEntity, ...keys: string[]): string[] | null {
  for (const key of keys) {
    const value = entity.metadata[key];
    if (Array.isArray(value)) {
      const items = value.filter((item): item is string => typeof item === "string");
      if (items.length > 0) return items;
    }
  }
  return null;
}

export function metadataCount(entity: AuthorizedSpineEntity, ...keys: string[]): number | null {
  for (const key of keys) {
    const value = entity.metadata[key];
    if (Array.isArray(value)) return value.length;
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return null;
}

export function metadataDate(entity: AuthorizedSpineEntity, ...keys: string[]): Date | null {
  const raw = metadataText(entity, ...keys);
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatEntityCurrency(entity: AuthorizedSpineEntity, ...keys: string[]): string {
  const value = metadataNumber(entity, ...keys);
  if (value === null) return NOT_AVAILABLE;
  const currency = metadataText(entity, "currency", "currencyCode")?.toUpperCase() ?? "USD";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return NOT_AVAILABLE;
  }
}

export function signalsForEntity(
  entity: AuthorizedSpineEntity,
  signals: AuthorizedSignal[]
): AuthorizedSignal[] {
  return signals.filter(
    (signal) => signal.entity_id === entity.id && signal.entity_type === entity.entity_type
  );
}

export function worstSeverity(signals: AuthorizedSignal[]): AuthorizedSignal["severity"] | null {
  if (signals.length === 0) return null;
  return signals.reduce((worst, signal) =>
    SEVERITY_RANK[signal.severity] > SEVERITY_RANK[worst.severity] ? signal : worst
  ).severity;
}

export function SignalPill({ signals }: { signals: AuthorizedSignal[] }) {
  const worst = worstSeverity(signals);
  if (!worst) return null;
  const tone =
    worst === "critical" || worst === "high"
      ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
      : worst === "medium"
        ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
        : "border-border bg-muted text-muted-foreground";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${tone}`}
      title={signals.map((signal) => signal.title).join("; ")}
      aria-label={`${signals.length} signal${signals.length === 1 ? "" : "s"}, worst ${worst}`}
    >
      {signals.length} {worst}
    </span>
  );
}

export function ContinuityRail({
  label,
  entities,
  signals,
  selectedId,
  provenance,
  now,
}: {
  label: string;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  selectedId: string | null;
  provenance: AuthorizedWorkbenchProvenance;
  now: Date;
}) {
  const selected = entities.find((entity) => entity.id === selectedId) ?? null;
  const visibleSignals = signals.filter((signal) => {
    const target = selected ? [selected] : entities;
    return target.some(
      (entity) => entity.id === signal.entity_id && entity.entity_type === signal.entity_type
    );
  });
  const readAt = Date.parse(provenance.spine_read_at);
  const stale = !Number.isFinite(readAt) || now.getTime() - readAt > STALE_MS;
  return (
    <aside aria-label={label} className="grid gap-3 border-l-4 bg-muted/30 p-4 md:grid-cols-3">
      <div>
        <p className="text-xs font-semibold uppercase">Selected truth</p>
        <p className="mt-2 text-sm">
          {selected?.name ?? "Select an authorized record to focus its evidence."}
        </p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase">Authorized signals</p>
        {visibleSignals.length === 0 ? (
          <p className="mt-2 text-sm">No authorized signals were returned.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {visibleSignals.map((signal) => (
              <li key={signal.id} className="rounded-md border bg-white border-[var(--iw-border)] p-2">
                <p className="text-sm font-medium">{signal.title}</p>
                <p className="text-xs">{signal.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase">Read continuity</p>
        <p className="mt-2 text-sm font-medium">{stale ? "Stale" : "Current"}</p>
        <time className="text-xs" dateTime={provenance.spine_read_at}>
          {provenance.spine_read_at}
        </time>
      </div>
    </aside>
  );
}
