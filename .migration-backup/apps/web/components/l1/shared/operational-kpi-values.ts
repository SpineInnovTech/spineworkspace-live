import type { OperationalKPI } from "./editable-domain-view";
import type { ProjectedMetric } from "@/lib/hooks/projection-view-model";

const normalized = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const hasValue = (value: unknown): value is string | number =>
  typeof value === "number"
    ? Number.isFinite(value)
    : typeof value === "string" && value.trim().length > 0;

/** Business tiles retain their meaning when reordered or when a metric is unavailable. */
export function resolveOperationalKpi(
  kpi: OperationalKPI,
  data:
    | {
        metrics?: ProjectedMetric[];
        metricValues?: Record<string, unknown>;
        summary?: Record<string, unknown>;
      }
    | null
    | undefined
): OperationalKPI {
  const metricId = kpi.metricId ?? kpi.id;
  const metric =
    data?.metrics?.find((candidate) => candidate.id === metricId) ??
    (!kpi.metricId
      ? data?.metrics?.find((candidate) => normalized(candidate.id) === normalized(kpi.label))
      : undefined);
  if (metric) {
    if (!hasValue(metric.value))
      return { ...kpi, value: "—", subtext: "Metric unavailable", trendValue: undefined };
    const value = String(metric.value);
    return {
      ...kpi,
      value: metric.unit === "%" && !value.endsWith("%") ? `${value}%` : value,
      subtext:
        metric.status === "stale"
          ? "Stale projection"
          : kpi.subtext === "Awaiting projection"
            ? "Projected metric"
            : kpi.subtext,
    };
  }
  const values = data?.metricValues;
  const value =
    values?.[metricId] ?? (kpi.summaryKey ? data?.summary?.[kpi.summaryKey] : undefined);
  return hasValue(value) ? { ...kpi, value: String(value), subtext: "Projected metric" } : kpi;
}
