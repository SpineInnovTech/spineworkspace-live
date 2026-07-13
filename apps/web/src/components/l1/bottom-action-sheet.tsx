/**
 * Bottom Action Sheet — §5.2e Spec Compliance
 *
 * Used ONLY for urgent Twin proposals, approval requests, action previews,
 * execution progress, and recoverable failures. Must NOT permanently obstruct
 * the user's work. Dismissible but re-appears for new urgent items.
 */

import { useState, useCallback, useEffect } from "react";
import {
  ChevronUp,
  ChevronDown,
  X,
  Check,
  AlertTriangle,
  Loader2,
  RotateCcw,
  Send,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type UrgentItemType = "proposal" | "approval" | "execution" | "failure";

export type ExecutionStatus =
  | "draft"
  | "validating"
  | "approval-required"
  | "queued"
  | "executing"
  | "provider-confirmed"
  | "synchronizing"
  | "completed"
  | "failed"
  | "retry-available"
  | "recovery-required";

export interface UrgentItem {
  id: string;
  type: UrgentItemType;
  title: string;
  description: string;
  /** Twin-prepared items get violet accent */
  isTwinPrepared: boolean;
  /** For execution items */
  executionStatus?: ExecutionStatus;
  /** For failure items */
  failureReason?: string;
  canRetry?: boolean;
  /** Actions */
  onApprove?: () => void;
  onReject?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  /** Metadata */
  affectedSystems?: string[];
  riskLevel?: "low" | "medium" | "high" | "critical";
  timestamp?: Date;
}

export interface BottomActionSheetProps {
  items: UrgentItem[];
  onDismissItem: (id: string) => void;
  onApproveItem: (id: string) => void;
  onRejectItem: (id: string) => void;
  onRetryItem?: (id: string) => void;
  maxVisible?: number;
}

// ─── Status Config ───────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  ExecutionStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  draft: { label: "Draft", color: "text-gray-500", icon: null },
  validating: {
    label: "Validating",
    color: "text-blue-500",
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  "approval-required": {
    label: "Needs Approval",
    color: "text-violet-500",
    icon: <Shield className="w-3 h-3" />,
  },
  queued: {
    label: "Queued",
    color: "text-amber-500",
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  executing: {
    label: "Executing",
    color: "text-blue-500",
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  "provider-confirmed": {
    label: "Confirmed",
    color: "text-green-500",
    icon: <Check className="w-3 h-3" />,
  },
  synchronizing: {
    label: "Syncing",
    color: "text-blue-500",
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
  },
  completed: {
    label: "Completed",
    color: "text-green-600",
    icon: <Check className="w-3 h-3" />,
  },
  failed: {
    label: "Failed",
    color: "text-red-500",
    icon: <AlertTriangle className="w-3 h-3" />,
  },
  "retry-available": {
    label: "Retry Available",
    color: "text-amber-500",
    icon: <RotateCcw className="w-3 h-3" />,
  },
  "recovery-required": {
    label: "Recovery Needed",
    color: "text-red-600",
    icon: <AlertTriangle className="w-3 h-3" />,
  },
};

const RISK_COLORS: Record<string, string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-orange-100 text-orange-700",
  critical: "bg-red-100 text-red-700",
};

// ─── Urgent Item Card ────────────────────────────────────────────────────────

function UrgentItemCard({
  item,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
}: {
  item: UrgentItem;
  onApprove: () => void;
  onReject: () => void;
  onRetry?: () => void;
  onDismiss: () => void;
}) {
  const statusConfig = item.executionStatus
    ? STATUS_CONFIG[item.executionStatus]
    : null;

  return (
    <div
      className={cn(
        "flex items-start gap-3 p-3 rounded-lg border transition-colors",
        item.isTwinPrepared
          ? "border-violet-200 bg-violet-50/50"
          : "border-border bg-card"
      )}
    >
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium truncate">{item.title}</span>
          {item.isTwinPrepared && (
            <Badge
              variant="outline"
              className="text-[10px] border-violet-300 text-violet-600"
            >
              Twin
            </Badge>
          )}
          {item.riskLevel && (
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                RISK_COLORS[item.riskLevel]
              )}
            >
              {item.riskLevel}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2">
          {item.description}
        </p>
        {statusConfig && (
          <div className={cn("flex items-center gap-1 mt-1 text-xs", statusConfig.color)}>
            {statusConfig.icon}
            <span>{statusConfig.label}</span>
          </div>
        )}
        {item.failureReason && (
          <p className="text-xs text-red-500 mt-1">{item.failureReason}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        {item.type === "proposal" || item.type === "approval" ? (
          <>
            <Button
              size="sm"
              variant="default"
              className="h-7 text-xs"
              onClick={onApprove}
            >
              <Check className="w-3 h-3 mr-1" />
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={onReject}
            >
              Reject
            </Button>
          </>
        ) : item.type === "failure" && item.canRetry ? (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={onRetry}
          >
            <RotateCcw className="w-3 h-3 mr-1" />
            Retry
          </Button>
        ) : item.type === "execution" ? (
          <Button size="sm" variant="ghost" className="h-7 text-xs">
            <Send className="w-3 h-3 mr-1" />
            View
          </Button>
        ) : null}
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={onDismiss}
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function BottomActionSheet({
  items,
  onDismissItem,
  onApproveItem,
  onRejectItem,
  onRetryItem,
  maxVisible = 3,
}: BottomActionSheetProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  // Filter out dismissed items
  const visibleItems = items.filter((item) => !dismissedIds.has(item.id));

  // Auto-re-appear when new items arrive
  useEffect(() => {
    const currentIds = new Set(items.map((i) => i.id));
    setDismissedIds((prev) => {
      const next = new Set(prev);
      for (const id of next) {
        if (!currentIds.has(id)) next.delete(id);
      }
      return next;
    });
  }, [items]);

  const handleDismiss = useCallback(
    (id: string) => {
      setDismissedIds((prev) => new Set(prev).add(id));
      onDismissItem(id);
    },
    [onDismissItem]
  );

  if (visibleItems.length === 0) return null;

  const overflowCount = visibleItems.length - maxVisible;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {visibleItems.length} urgent item{visibleItems.length !== 1 ? "s" : ""}
          </span>
          {overflowCount > 0 && (
            <Badge variant="secondary" className="text-[10px]">
              +{overflowCount} more
            </Badge>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </Button>
      </div>

      {/* Items */}
      {!collapsed && (
        <ScrollArea className="max-h-[200px]">
          <div className="p-3 space-y-2">
            {visibleItems.slice(0, maxVisible).map((item) => (
              <UrgentItemCard
                key={item.id}
                item={item}
                onApprove={() => onApproveItem(item.id)}
                onReject={() => onRejectItem(item.id)}
                onRetry={() => onRetryItem?.(item.id)}
                onDismiss={() => handleDismiss(item.id)}
              />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
