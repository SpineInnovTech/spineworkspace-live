"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useActionLedger } from "@/lib/platform/hooks";
import {
  deriveLedgerStage,
  LEDGER_STAGE_META,
  LEDGER_GUIDANCE_COPY,
  type LedgerStage,
} from "@/lib/platform/action-ledger";

const TONE_CLASSES: Record<
  "pending" | "progress" | "success" | "warning" | "danger" | "neutral",
  string
> = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  progress: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  success: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  warning: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  danger: "bg-red-500/10 text-red-600 border-red-500/20",
  neutral: "bg-muted text-muted-foreground border-border",
};

function StageBadge({ stage }: { stage: LedgerStage }) {
  const meta = LEDGER_STAGE_META[stage];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TONE_CLASSES[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}

/**
 * Action Ledger — operator-readable governance timeline.
 * Proposal -> approval -> execution -> reconciliation with terminal states.
 * Degraded upstream state is shown honestly (never an empty "all clear").
 */
export function ActionLedger({ limit = 8 }: { limit?: number }) {
  const { ledger, isLoading } = useActionLedger();

  if (isLoading) {
    return <p className="text-xs text-muted-foreground">Loading action ledger&hellip;</p>;
  }

  if (!ledger) return null;

  if (ledger.source === "unavailable") {
    return (
      <Card className="p-4">
        <h3 className="text-sm font-semibold">Action Ledger</h3>
        <p className="mt-1 text-xs text-muted-foreground">{ledger.reason}</p>
      </Card>
    );
  }

  if (ledger.items.length === 0) {
    return (
      <Card className="p-4">
        <h3 className="text-sm font-semibold">Action Ledger</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          No governed actions recorded for this workspace yet.
        </p>
      </Card>
    );
  }

  const rows = ledger.items
    .map((item) => ({ item, derived: deriveLedgerStage(item, ledger.generatedAt) }))
    .slice(0, limit);

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Action Ledger</h3>
        <span className="text-xs text-muted-foreground" title={ledger.correlationId}>
          {ledger.items.length} operations
        </span>
      </div>
      <div className="space-y-2">
        {rows.map(({ item, derived }) => (
          <div
            key={item.operationId}
            className="flex items-start justify-between gap-3 rounded-md border border-border/60 px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{item.proposal.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {LEDGER_GUIDANCE_COPY[derived.guidance]}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">
                {item.operationId}
                {item.proposal.confidenceScore !== undefined &&
                  ` · confidence ${Math.round(item.proposal.confidenceScore * 100)}%`}
                {item.execution?.idempotencyKey && ` · ${item.execution.idempotencyKey}`}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StageBadge stage={derived.stage} />
              {item.decision && (
                <span className="text-[10px] text-muted-foreground">
                  by {item.decision.decidedBy}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
