"use client";

import { useMemo, useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { CognitiveTwinChat } from "@/components/cognitive-twin-chat";

type HealthStatus = "healthy" | "at-risk" | "active" | "churned";

type AccountRow = {
  id: string;
  name: string;
  segment: string;
  industry: string;
  csm: string;
  arr: number;
  health: number;
  status: HealthStatus | string;
  renewalDate: string;
  lastTouch: string;
};

function mapAccount(entity: Record<string, unknown>, index: number): AccountRow {
  const healthRaw = entity.health_score ?? entity.health ?? entity.healthScore ?? 0;
  const statusRaw = String(entity.status ?? entity.health_status ?? entity.risk_level ?? "active");
  let status: HealthStatus | string = statusRaw;
  if (/at.?risk/i.test(statusRaw)) status = "at-risk";
  else if (/healthy/i.test(statusRaw)) status = "healthy";
  else if (/churn/i.test(statusRaw)) status = "churned";

  return {
    id: String(entity.account_id ?? entity.id ?? entity.source_id ?? `account-${index}`),
    name: String(entity.account_name ?? entity.name ?? "Unknown account"),
    segment: String(entity.segment ?? entity.tier ?? "—"),
    industry: String(entity.industry ?? "—"),
    csm: String(entity.csm ?? entity.owner ?? entity.assignee ?? "—"),
    arr: Number(entity.arr ?? entity.annual_recurring_revenue ?? 0),
    health: Number(healthRaw),
    status,
    renewalDate: String(entity.renewal_date ?? entity.renewalDate ?? "—"),
    lastTouch: String(entity.last_touch ?? entity.updated_at ?? "—"),
  };
}

export function CSAccountsView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<HealthStatus | "all">("all");

  const { data, status } = useHydrateProjection<{
    accounts?: Array<Record<string, unknown>>;
    account_master?: Array<Record<string, unknown>>;
  }>("account-success");

  const isLive = shouldRenderView(status);

  const accounts = useMemo(() => {
    if (!isLive) return [] as AccountRow[];
    const entities = (data?.accounts ?? data?.account_master ?? []) as Array<Record<string, unknown>>;
    return entities.map(mapAccount);
  }, [data, isLive]);

  const kpis = useMemo(() => {
    const totalAccounts = accounts.length;
    if (totalAccounts === 0) {
      return {
        totalAccounts: 0,
        totalARR: 0,
        avgHealth: "—",
        atRisk: 0,
        renewals90d: 0,
        renewalValue: 0,
      };
    }
    const totalARR = accounts.reduce((sum, acc) => sum + acc.arr, 0);
    const avgHealth = accounts.reduce((sum, acc) => sum + acc.health, 0) / totalAccounts;
    const atRisk = accounts.filter((acc) => acc.status === "at-risk").length;
    const renewals90d = accounts.filter((acc) => {
      if (acc.renewalDate === "—") return false;
      const renewal = new Date(acc.renewalDate);
      if (Number.isNaN(renewal.getTime())) return false;
      const today = new Date();
      const daysUntil = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 90 && daysUntil > 0;
    });
    const renewalValue = renewals90d.reduce((sum, acc) => sum + acc.arr, 0);
    return {
      totalAccounts,
      totalARR,
      avgHealth: avgHealth.toFixed(1),
      atRisk,
      renewals90d: renewals90d.length,
      renewalValue,
    };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const matchesSearch =
        account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        account.csm.toLowerCase().includes(searchQuery.toLowerCase()) ||
        account.industry.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterStatus === "all" || account.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [accounts, searchQuery, filterStatus]);

  const statusCounts = useMemo(() => {
    return {
      all: accounts.length,
      healthy: accounts.filter((a) => a.status === "healthy").length,
      "at-risk": accounts.filter((a) => a.status === "at-risk").length,
      active: accounts.filter((a) => a.status === "active").length,
      churned: accounts.filter((a) => a.status === "churned").length,
    };
  }, [accounts]);

  const formatCurrency = (amount: number) => {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
    return `$${amount}`;
  };

  const formatDate = (dateStr: string) => {
    if (dateStr === "—") return "—";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const getHealthColor = (health: number) => {
    if (health >= 8) return "text-[var(--iw-spine)]";
    if (health >= 6) return "text-warning";
    return "text-red-700";
  };

  const getStatusBadge = (statusLabel: string) => {
    const classes = {
      healthy: "bg-green-100 text-green-800 border-success",
      "at-risk": "bg-amber-100 text-amber-800 border-warning",
      active: "bg-blue-100 text-blue-800 border-primary",
      churned: "bg-red-100 text-red-800 border-danger",
    };
    return classes[statusLabel as keyof typeof classes] || "bg-muted text-muted-foreground border-border";
  };

  if (!isLive) {
    return <ProjectionStateView state={status.state} message={status.message} />;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
      <div className="fixed bottom-6 right-6 z-50 w-96">
        <CognitiveTwinChat />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Accounts Hub</h1>
        <p className="text-base text-muted-foreground max-w-3xl">
          Customer accounts from authorized Account Success projections — no fixture rows.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <Card className="relative overflow-hidden border-t-4 border-t-primary/80">
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Total Accounts
            </div>
            <div className="text-3xl font-bold text-foreground">{kpis.totalAccounts}</div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-t-4 border-t-primary">
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Total ARR
            </div>
            <div className="text-3xl font-bold text-foreground">{formatCurrency(kpis.totalARR)}</div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-t-4 border-t-primary">
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Avg Health
            </div>
            <div className="text-3xl font-bold text-foreground">{kpis.avgHealth}</div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-t-4 border-t-primary">
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              At Risk
            </div>
            <div className="text-3xl font-bold text-foreground">{kpis.atRisk}</div>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-t-4 border-t-primary">
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
              Renewals (90d)
            </div>
            <div className="text-3xl font-bold text-foreground">{kpis.renewals90d}</div>
            <div className="text-sm text-muted-foreground mt-1">
              {formatCurrency(kpis.renewalValue)} value
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1 relative min-w-[200px]">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by account name, CSM, or industry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 h-10"
              />
            </div>
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              onClick={() => setFilterStatus("all")}
            >
              All ({statusCounts.all})
            </Button>
            <Button
              variant={filterStatus === "healthy" ? "default" : "outline"}
              onClick={() => setFilterStatus("healthy")}
            >
              Healthy ({statusCounts.healthy})
            </Button>
            <Button
              variant={filterStatus === "at-risk" ? "default" : "outline"}
              onClick={() => setFilterStatus("at-risk")}
            >
              At Risk ({statusCounts["at-risk"]})
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAccounts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No accounts in this projection yet. Connect Account Success sources through Platform when
              authorized.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>CSM</TableHead>
                  <TableHead>ARR</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Renewal Date</TableHead>
                  <TableHead>Last Touch</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAccounts.map((account) => (
                  <TableRow key={account.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="font-semibold text-foreground text-base">{account.name}</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {account.segment} · {account.industry}
                      </div>
                    </TableCell>
                    <TableCell>{account.csm}</TableCell>
                    <TableCell>
                      <div className="font-bold text-foreground">{formatCurrency(account.arr)}</div>
                    </TableCell>
                    <TableCell>
                      <span className={`font-bold text-lg ${getHealthColor(account.health)}`}>
                        {account.health || "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${getStatusBadge(String(account.status))} border-2`}>
                        {account.status === "at-risk"
                          ? "At Risk"
                          : String(account.status).charAt(0).toUpperCase() +
                            String(account.status).slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(account.renewalDate)}</TableCell>
                    <TableCell>{formatDate(account.lastTouch)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
