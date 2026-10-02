/**
 * ReadinessBar stub — visual indicator of Spine readiness score.
 */

export function ReadinessBar({
  score = 87,
  department: _department,
}: {
  score?: number;
  department?: string;
}) {
  const pct = Math.max(0, Math.min(100, score));
  const color =
    pct >= 80
      ? "var(--color-primary)"
      : pct >= 60
        ? "var(--color-chart-2)"
        : "var(--color-destructive)";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
    </div>
  );
}

function ProvenanceBadge({ provenance }: { provenance?: unknown }) {
  const label =
    typeof provenance === "string"
      ? provenance
      : provenance && typeof provenance === "object" && "source" in provenance
        ? String((provenance as { source?: unknown }).source ?? "Spine")
        : "Spine";

  return (
    <span className="inline-flex items-center rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
      {label}
    </span>
  );
}
