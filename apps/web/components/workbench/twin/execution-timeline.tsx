"use client";

/**
 * Execution Timeline & Hermes Receipt Ledger
 *
 * Displays verifiable execution steps, policy approvals, and cryptographic receipts
 * produced by the Hermes execution runtime.
 */

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, CheckCircle2, Clock, Terminal, Key } from "lucide-react";

export interface ExecutionEvent {
  id: string;
  timestamp: string;
  actionRef: string;
  policyRef: string;
  status: "verified" | "pending" | "running";
  receiptId?: string;
  digest?: string;
}

export interface ExecutionTimelineProps {
  events?: ExecutionEvent[];
  className?: string;
}

const DEFAULT_EVENTS: ExecutionEvent[] = [
  {
    id: "evt-1",
    timestamp: "10:42:15 AM",
    actionRef: "crm.account.read_telemetry",
    policyRef: "pol_spine_fabric_read",
    status: "verified",
    receiptId: "rcp_hermes_01_read_telemetry",
    digest: "sha256:4a8c9b1...e7f2",
  },
  {
    id: "evt-2",
    timestamp: "10:44:02 AM",
    actionRef: "legal.clause.evaluate_sovereignty",
    policyRef: "pol_compliance_clause_142",
    status: "verified",
    receiptId: "rcp_hermes_02_clause_eval",
    digest: "sha256:7b1d2e3...c4a1",
  },
  {
    id: "evt-3",
    timestamp: "10:45:30 AM",
    actionRef: "crm.deal.update_schedule",
    policyRef: "dec_approve_24m_renewal",
    status: "pending",
  },
];

export function ExecutionTimeline({ events = DEFAULT_EVENTS, className }: ExecutionTimelineProps) {
  return (
    <div className={cn("space-y-4", className)} data-testid="execution-timeline">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-bold text-foreground">Hermes Execution Ledger</h3>
        </div>
        <span className="text-xs text-muted-foreground">Governed Action Receipts</span>
      </div>

      <div className="space-y-2.5">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="rounded-xl border border-border/80 bg-card/60 p-3 text-xs space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono font-semibold text-foreground">{evt.actionRef}</span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] py-0 px-1.5 font-medium",
                  evt.status === "verified" && "border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/20",
                  evt.status === "pending" && "border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-50/30 dark:bg-amber-950/20"
                )}
              >
                {evt.status}
              </Badge>
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Policy: {evt.policyRef}</span>
              <span>{evt.timestamp}</span>
            </div>

            {evt.receiptId && (
              <div className="pt-1.5 border-t border-border/40 flex items-center justify-between text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
                <span className="flex items-center gap-1">
                  <Key className="h-3 w-3" />
                  {evt.receiptId}
                </span>
                {evt.digest && <span className="opacity-70">{evt.digest}</span>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
