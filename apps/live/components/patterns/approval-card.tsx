import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/patterns/status-badge";
import type { ApprovalRequest } from "@/lib/data/types";
import { approvalStatusMeta } from "@/lib/status-tone";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const riskToneClasses: Record<ApprovalRequest["riskLevel"], string> = {
  low: "text-emerald-600 dark:text-emerald-400",
  medium: "text-amber-600 dark:text-amber-400",
  high: "text-red-600 dark:text-red-400",
};

interface ApprovalCardProps {
  approval: ApprovalRequest;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

export function ApprovalCard({ approval, onApprove, onReject }: ApprovalCardProps) {
  const statusMeta = approvalStatusMeta[approval.status];
  const isPending = approval.status === "pending";

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-foreground">{approval.title}</h3>
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          </div>
          <p className="text-sm text-muted-foreground">{approval.description}</p>
        </div>
        <span className={cn("shrink-0 text-xs font-semibold uppercase tracking-wide", riskToneClasses[approval.riskLevel])}>
          {approval.riskLevel} risk
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span>Requested by <span className="font-medium text-foreground">{approval.requestedBy}</span></span>
        <span>{formatRelativeTime(approval.requestedAt)}</span>
        <span>Policy: {approval.policy}</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {approval.affectedSystems.map((system) => (
          <span key={system} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {system}
          </span>
        ))}
      </div>

      {isPending && (onApprove || onReject) && (
        <div className="mt-4 flex gap-2 border-t border-border pt-4">
          <Button size="sm" onClick={() => onApprove?.(approval.id)}>Approve</Button>
          <Button size="sm" variant="outline" onClick={() => onReject?.(approval.id)}>Reject</Button>
        </div>
      )}
    </Card>
  );
}
