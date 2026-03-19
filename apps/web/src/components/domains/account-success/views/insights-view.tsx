/**
 * Generated Insights View — AI-generated CS/TAM insights with recommendations.
 * Uses success page projections and keeps the UI shell stable.
 */
import { useMemo, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, Search, Sparkles, X } from "lucide-react";
import { useSuccessCSPage } from "../../../../hooks/use-cs-data";
import {
  coverageLabel,
  getSection,
  getSectionArray,
  ProjectionInsight,
} from "../success-projection-utils";

const insightStatusColors: Record<string, string> = {
  New: "#3b82f6",
  Reviewed: "#f59e0b",
  Actioned: "#22c55e",
  Dismissed: "#6b7280",
};

function normalizeInsightStatus(insight: ProjectionInsight) {
  if (insight.type === "positive") return "Actioned";
  if (insight.type === "risk" || insight.type === "renewal") return "New";
  if (insight.type === "engagement") return "Reviewed";
  return "New";
}

export function InsightsView() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { data, isLoading, error } = useSuccessCSPage("ai_insights");

  const section = getSection<ProjectionInsight[]>(data, "insights");
  const insights = getSectionArray<ProjectionInsight>(data, "insights");

  const filtered = useMemo(
    () =>
      insights
        .map((insight) => ({ ...insight, normalizedStatus: normalizeInsightStatus(insight) }))
        .filter((insight) => {
          if (
            search &&
            !insight.title.toLowerCase().includes(search.toLowerCase()) &&
            !insight.description.toLowerCase().includes(search.toLowerCase())
          ) {
            return false;
          }
          if (statusFilter !== "all" && insight.normalizedStatus !== statusFilter) return false;
          return true;
        })
        .sort((left, right) => right.detectedAt.localeCompare(left.detectedAt)),
    [insights, search, statusFilter]
  );

  const newCount = filtered.filter((insight) => insight.normalizedStatus === "New").length;

  if (error) {
    return (
      <div className="h-full overflow-auto p-4 flex items-center justify-center">
        <div className="text-center space-y-2">
          <X className="w-10 h-10 text-red-500 mx-auto" />
          <h3 className="font-semibold">Failed to load insights</h3>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-lg text-foreground" style={{ fontWeight: 600 }}>
              Generated Insights
            </h2>
            <p className="text-xs text-muted-foreground">
              {isLoading ? "Loading insights..." : `${insights.length} insights · ${newCount} new`}{" "}
              · {coverageLabel(section)}
            </p>
          </div>
          <div
            className="px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[10px]"
            style={{
              background: "linear-gradient(135deg, #00BCD420, #9C27B020)",
              color: "#9C27B0",
              fontWeight: 600,
            }}
          >
            <Sparkles className="w-3 h-3" />
            Projection-backed
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-card focus:outline-none focus:ring-1 focus:ring-primary/30 w-44"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="text-xs rounded-lg border border-border bg-card px-2.5 py-1.5 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="New">New</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Actioned">Actioned</option>
            <option value="Dismissed">Dismissed</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((insight) => {
          const status = insight.normalizedStatus;
          const statusColor = insightStatusColors[status] || insightStatusColors.New;

          return (
            <div
              key={insight.id}
              className="rounded-xl border bg-card overflow-hidden"
              style={{ borderColor: status === "New" ? "#3b82f640" : "var(--border)" }}
            >
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        background:
                          status === "New"
                            ? "linear-gradient(135deg, #00BCD420, #9C27B020)"
                            : `${statusColor}10`,
                      }}
                    >
                      {status === "New" ? (
                        <Sparkles className="w-4 h-4" style={{ color: "#9C27B0" }} />
                      ) : status === "Actioned" ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : status === "Reviewed" ? (
                        <Eye className="w-4 h-4 text-amber-500" />
                      ) : (
                        <X className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-foreground" style={{ fontWeight: 600 }}>
                          {insight.title}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          · {new Date(insight.detectedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-foreground mt-1.5 leading-relaxed">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      fontWeight: 600,
                      color: statusColor,
                      background: `${statusColor}15`,
                    }}
                  >
                    {status}
                  </span>
                </div>

                <div
                  className="p-3 rounded-lg border border-border/50"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,188,212,0.03), rgba(156,39,176,0.03))",
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Lightbulb className="w-3.5 h-3.5" style={{ color: "#9C27B0" }} />
                    <span
                      className="text-[9px] uppercase tracking-wider"
                      style={{ fontWeight: 600, color: "#9C27B0" }}
                    >
                      Recommended Action
                    </span>
                  </div>
                  <p className="text-xs text-foreground leading-relaxed">
                    {insight.suggestedAction ||
                      "Review the underlying signal and coordinate next steps."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <span className="text-muted-foreground">Sources:</span>
                  {insight.sources.length > 0 ? (
                    insight.sources.map((source) => (
                      <span
                        key={`${insight.id}-${source}`}
                        className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700"
                        style={{ fontWeight: 500 }}
                      >
                        {source}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground italic">No proof sources attached</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {!isLoading && filtered.length === 0 && (
          <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
            No insights match this filter yet.
          </div>
        )}
      </div>
    </div>
  );
}
