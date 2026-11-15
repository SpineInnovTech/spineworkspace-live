"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PendingApproval {
  id: string;
  type: string;
  title: string;
  description?: string;
  confidence?: number;
  entity?: {
    id: string;
    name: string;
    type: "account" | "contact" | "deal" | "ticket" | string;
  };
  priority?: "low" | "medium" | "high" | "urgent";
  urgency?: "low" | "medium" | "high" | "urgent" | string;
  createdAt?: string;
  proposedAt?: string;
  evidenceSummary?: string;
  evidence?: any;
  impact?: any;
  suggestedAction?: any;
}

export interface PendingApprovalsCardProps {
  approvals?: PendingApproval[];
  onApprove?: (approval: PendingApproval) => void;
  onReject?: (approval: PendingApproval) => void;
  onApprovalClick?: (approval: PendingApproval) => void;
  onQuickApprove?: (approval: PendingApproval) => Promise<any> | void;
  onQuickReject?: (approval: PendingApproval) => Promise<any> | void;
  className?: string;
}

export function PendingApprovalsCard({
  approvals = [],
  onApprove,
  onReject,
  onApprovalClick,
  onQuickApprove,
  onQuickReject,
  className,
}: PendingApprovalsCardProps) {
  const handleApprove = onApprove || onQuickApprove;
  const handleReject = onReject || onQuickReject;

  if (approvals.length === 0) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No pending approvals at this time.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
          <Badge variant="outline">{approvals.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {approvals.map((app) => (
          <div
            key={app.id}
            onClick={() => onApprovalClick?.(app)}
            className={cn(
              "flex items-center justify-between p-3 border rounded-lg bg-card/50",
              onApprovalClick && "cursor-pointer hover:bg-secondary/40"
            )}
          >
            <div>
              <p className="text-sm font-medium">{app.title}</p>
              {app.description && (
                <p className="text-xs text-muted-foreground mt-0.5">{app.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  handleReject?.(app);
                }}
              >
                Dismiss
              </Button>
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleApprove?.(app);
                }}
              >
                Approve
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
