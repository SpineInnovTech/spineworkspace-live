/**
 * BizOps — Queue view
 * Pending approvals, blocked tasks, and cross-functional action items.
 */
import { useState } from "react";
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  GitBranch,
  Briefcase,
  Users,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Priority = "high" | "medium" | "low";

interface QueueItem {
  id: string;
  title: string;
  domain: string;
  type: string;
  priority: Priority;
  dueIn: string;
  assignee: string;
}

const MOCK_QUEUE: QueueItem[] = [
  {
    id: "1",
    title: "Approve Q2 budget reallocation",
    domain: "Finance",
    type: "approval",
    priority: "high",
    dueIn: "2h",
    assignee: "You",
  },
  {
    id: "2",
    title: "Review vendor contract renewal — Acme Corp",
    domain: "Procurement",
    type: "review",
    priority: "high",
    dueIn: "Today",
    assignee: "You",
  },
  {
    id: "3",
    title: "Unblock engineering sprint — missing requirements",
    domain: "Product",
    type: "blocker",
    priority: "medium",
    dueIn: "Tomorrow",
    assignee: "You",
  },
  {
    id: "4",
    title: "Sign off on new hire onboarding workflow",
    domain: "HR",
    type: "approval",
    priority: "medium",
    dueIn: "2 days",
    assignee: "You",
  },
  {
    id: "5",
    title: "Confirm SLA breach escalation path",
    domain: "Service",
    type: "decision",
    priority: "low",
    dueIn: "3 days",
    assignee: "You",
  },
];

const PRIORITY_CONFIG: Record<Priority, { color: string; label: string }> = {
  high: { color: "destructive", label: "High" },
  medium: { color: "default", label: "Medium" },
  low: { color: "secondary", label: "Low" },
};

const TYPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  approval: CheckCircle,
  review: Clock,
  blocker: AlertTriangle,
  decision: GitBranch,
};

export function BizOpsQueueView() {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const activeItems = MOCK_QUEUE.filter((item) => !dismissed.has(item.id));

  return (
    <div className="p-6 min-h-full overflow-y-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">BizOps Queue</h1>
        <p className="text-sm text-gray-600">
          Pending approvals, blockers, and cross-functional decisions requiring your attention.
        </p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        {[
          { icon: Clock, label: "Pending", count: activeItems.length, color: "text-amber-500" },
          {
            icon: AlertTriangle,
            label: "Blockers",
            count: activeItems.filter((i) => i.type === "blocker").length,
            color: "text-red-500",
          },
          {
            icon: CheckCircle,
            label: "Approvals",
            count: activeItems.filter((i) => i.type === "approval").length,
            color: "text-green-500",
          },
        ].map(({ icon: Icon, label, count, color }) => (
          <Card key={label} className="flex-1">
            <CardContent className="p-4 flex items-center gap-3">
              <Icon className={`w-5 h-5 ${color}`} />
              <div>
                <div className="text-xl font-bold">{count}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {activeItems.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <p className="font-medium text-gray-900">Queue is clear</p>
              <p className="text-sm text-gray-600 mt-1">No pending items. Great work.</p>
            </CardContent>
          </Card>
        ) : (
          activeItems.map((item) => {
            const TypeIcon = TYPE_ICONS[item.type] || Briefcase;
            const priorityCfg = PRIORITY_CONFIG[item.priority];
            return (
              <Card key={item.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                        <TypeIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px]">
                            {item.domain}
                          </Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Due {item.dueIn}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Users className="w-3 h-3" /> {item.assignee}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={priorityCfg.color as any}>{priorityCfg.label}</Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDismissed((prev) => new Set([...prev, item.id]))}
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="gap-1">
                        Act <ChevronRight className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
