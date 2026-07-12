"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatTile } from "@/components/patterns/stat-tile";
import { ApprovalCard } from "@/components/patterns/approval-card";
import { seedApprovals } from "@/lib/data/seed/approvals";
import type { ApprovalRequest, ApprovalStatus } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const tabs: { id: ApprovalStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

export default function GovernancePage() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(seedApprovals);
  const [tab, setTab] = useState<ApprovalStatus | "all">("pending");

  const filtered = useMemo(() => approvals.filter((a) => tab === "all" || a.status === tab), [approvals, tab]);
  const pendingCount = approvals.filter((a) => a.status === "pending").length;
  const approvedCount = approvals.filter((a) => a.status === "approved").length;
  const highRiskCount = approvals.filter((a) => a.riskLevel === "high" && a.status === "pending").length;

  function decide(id: string, status: "approved" | "rejected") {
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    toast.success(status === "approved" ? "Approval granted" : "Request rejected");
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="Governance & Approvals"
        description="Every automated action that touches a live system is checked against policy and routed here for human sign-off."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Pending approvals" value={pendingCount} icon={<Clock className="size-4" />} />
        <StatTile label="High risk pending" value={highRiskCount} icon={<ShieldCheck className="size-4" />} />
        <StatTile label="Approved this week" value={approvedCount} icon={<CheckCircle2 className="size-4" />} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <Button
            key={t.id}
            size="sm"
            variant={tab === t.id ? "default" : "outline"}
            className="rounded-full"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((approval) => (
          <ApprovalCard
            key={approval.id}
            approval={approval}
            onApprove={(id) => decide(id, "approved")}
            onReject={(id) => decide(id, "rejected")}
          />
        ))}
        {filtered.length === 0 && (
          <div className={cn("flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center")}>
            <XCircle className="size-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No approvals in this view.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
