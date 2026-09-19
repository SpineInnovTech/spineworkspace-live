"use client";

// Account Attention Panel — renders the Business Context → KPI → Signal → Work
// chain for a selected Account. Every signal carries its evidence, coverage,
// quality and lifecycle — never a bare score. Data comes from the canonical
// attention DTO (/api/spine/accounts/:id/attention → Spine workbench).

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Clock, Eye, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LinkedWork {
  work_id: string;
  chain_state: string;
  title: string | null;
  status: string | null;
  priority: string | null;
  owner_id: string | null;
  next_action: string | null;
  due_at: string | null;
  verification_state: string | null;
  reconciliation_state: string | null;
}

interface AccountSignal {
  signal_id: string;
  kpi_id: string | null;
  condition: string;
  severity: string;
  lifecycle: string;
  observed_value: number | null;
  baseline_value: number | null;
  delta: number | null;
  delta_percent: number | null;
  explanation: string | null;
  confidence: number | null;
  coverage: unknown;
  quality: unknown;
  source_freshness: Record<string, string> | null;
  valid_until: string | null;
  evidence: Array<{ source: string; record_id: string; observed_at: string }>;
  recommended_work: { objective?: string } | null;
  first_seen_at: string | null;
  last_seen_at: string | null;
  resolved_at: string | null;
  resolution: string | null;
  work: LinkedWork | null;
}

interface AttentionDTO {
  account: {
    name?: string;
    health_score?: number | null;
    arr_usd?: number | null;
    last_interaction_at?: string | null;
  } | null;
  account_found: boolean;
  signals: AccountSignal[];
  generated_at: string;
}

const LIFECYCLE_LABEL: Record<string, string> = {
  detected: "Detected",
  active: "Needs attention",
  acknowledged: "Acknowledged",
  in_progress: "Being addressed",
  suppressed: "Suppressed",
  resolved: "Resolved",
  expired: "Evidence expired",
  invalidated: "Invalidated",
};

const SEVERITY_VARIANT: Record<string, "destructive" | "secondary" | "outline"> = {
  critical: "destructive",
  high: "destructive",
  medium: "secondary",
  low: "outline",
};

function freshnessLabel(iso: string | null | undefined): string {
  if (!iso) return "unknown";
  const ms = Date.now() - Date.parse(iso);
  if (ms < 120_000) return "just now";
  if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} min ago`;
  if (ms < 86_400_000) return `${Math.floor(ms / 3_600_000)} h ago`;
  return `${Math.floor(ms / 86_400_000)} d ago`;
}

export function AccountAttentionPanel({ accountId }: { accountId: string }) {
  const [data, setData] = useState<AttentionDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/spine/accounts/${encodeURIComponent(accountId)}/attention`);
      if (!res.ok) throw new Error(`attention ${res.status}`);
      setData((await res.json()) as AttentionDTO);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId]);

  if (loading && !data) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <RefreshCw className="h-4 w-4 animate-spin" /> Loading account attention…
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
        <p className="font-medium">Could not load account attention</p>
        <p className="mt-1 text-xs opacity-80">{error}</p>
        <Button size="sm" variant="outline" onClick={() => void load()} className="mt-2 gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Button>
      </div>
    );
  }

  if (!data) return null;

  const active = data.signals.filter(
    (s) => !["resolved", "expired", "invalidated"].includes(s.lifecycle)
  );
  const closed = data.signals.filter((s) =>
    ["resolved", "expired", "invalidated"].includes(s.lifecycle)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> Evaluated {freshnessLabel(data.generated_at)}
        </span>
        <Button size="sm" variant="ghost" onClick={() => void load()} className="h-7 gap-1 text-xs">
          <RefreshCw className="h-3 w-3" /> Refresh
        </Button>
      </div>

      {data.signals.length === 0 && (
        <div className="rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          <CheckCircle2 className="mb-1 h-4 w-4 text-green-600" />
          No active conditions for this account. Signals appear here when evaluated KPIs cross their
          declared thresholds on current evidence.
        </div>
      )}

      {[...active, ...closed].map((s) => (
        <div key={s.signal_id} className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {s.kpi_id?.replace(/^acct\./, "").replaceAll("_", " ") ?? s.condition}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {LIFECYCLE_LABEL[s.lifecycle] ?? s.lifecycle}
                {s.confidence != null && ` · Confidence ${Math.round(s.confidence * 100)}%`}
              </p>
            </div>
            <Badge
              variant={SEVERITY_VARIANT[s.severity] ?? "secondary"}
              className="text-[10px] uppercase"
            >
              {s.severity}
            </Badge>
          </div>

          {s.explanation && <p className="mt-2 text-sm">{s.explanation}</p>}

          {(s.observed_value != null || s.delta_percent != null) && (
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
              {s.observed_value != null && <span>Observed {s.observed_value}</span>}
              {s.baseline_value != null && <span>Baseline {s.baseline_value}</span>}
              {s.delta_percent != null && (
                <span>
                  {s.delta_percent > 0 ? "+" : ""}
                  {s.delta_percent}%
                </span>
              )}
            </div>
          )}

          {s.quality && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Eye className="h-3 w-3" />
              Quality: {String(s.quality)}
              {s.source_freshness && Object.keys(s.source_freshness).length > 0 && (
                <span>· last update {freshnessLabel(Object.values(s.source_freshness)[0])}</span>
              )}
            </p>
          )}

          {s.work && (
            <div className="mt-3 rounded-md border border-border bg-muted/30 p-3 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Current work
              </p>
              <p className="mt-1">{s.work.title ?? "Linked work"}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {s.work.owner_id && <>Owner: {s.work.owner_id} · </>}
                {s.work.status && <>Status: {s.work.status}</>}
                {s.work.due_at && <> · Due {new Date(s.work.due_at).toLocaleDateString()}</>}
              </p>
              {s.work.next_action && <p className="mt-1 text-xs">Next: {s.work.next_action}</p>}
              {s.work.verification_state && s.work.verification_state !== "unverified" && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Verification: {s.work.verification_state}
                  {s.work.reconciliation_state &&
                    ` · Reconciliation: ${s.work.reconciliation_state}`}
                </p>
              )}
            </div>
          )}

          {s.resolved_at && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-green-700">
              <CheckCircle2 className="h-3 w-3" />
              Resolved {freshnessLabel(s.resolved_at)}
              {s.resolution && ` — ${s.resolution}`}
            </p>
          )}

          <p className="mt-2 text-[11px] text-muted-foreground">
            First seen {freshnessLabel(s.first_seen_at)} · last evaluated{" "}
            {freshnessLabel(s.last_seen_at)}
          </p>
        </div>
      ))}

      {active.length === 0 && data.signals.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          <AlertTriangle className="h-4 w-4" />
          All conditions for this account are resolved or expired.
        </div>
      )}
    </div>
  );
}
