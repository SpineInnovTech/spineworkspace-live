"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

interface ProjectionManifest {
  role: string;
  department: string;
  industry?: string;
  primaryEntities: string[];
  kpis: Array<{
    name: string;
    value: string | number;
    trend?: "up" | "down" | "neutral";
    unit?: string;
  }>;
  defaultView: "table" | "board" | "calendar" | "timeline";
  availableViews: string[];
  capabilities: Array<{
    id: string;
    name: string;
    icon?: string;
  }>;
  signalSubscriptions: string[];
}

interface RoleBasedWorkbenchProps {
  /**
   * User's role (e.g., 'finance_manager', 'sales_rep', 'engineer')
   * In production, would come from auth context
   */
  userRole?: string;

  /**
   * User's department (e.g., 'finance', 'sales', 'engineering')
   * In production, would come from auth context
   */
  userDepartment?: string;

  /**
   * User's industry vertical
   * In production, would come from tenant context
   */
  userIndustry?: string;
}

/**
 * Example projection manifests for different roles
 * In production, these would be stored in the database and queried via Spine
 */
const exampleProjections: Record<string, ProjectionManifest> = {
  finance_manager: {
    role: "Finance Manager",
    department: "Finance",
    industry: "Technology",
    primaryEntities: ["Invoices", "Payments", "Contracts", "Vendors"],
    kpis: [
      { name: "Outstanding Invoices", value: "$2.4M", trend: "down", unit: "USD" },
      { name: "Cash Flow (30d)", value: "$1.2M", trend: "up", unit: "USD" },
      { name: "Budget Utilization", value: "73%", trend: "neutral" },
      { name: "Contract Expirations (90d)", value: "8", trend: "up" },
    ],
    defaultView: "table",
    availableViews: [
      "Invoice Queue",
      "Payment Calendar",
      "Budget vs Actual",
      "Vendor Contracts",
      "Approval Queue",
    ],
    capabilities: [
      { id: "create-invoice", name: "Create Invoice" },
      { id: "approve-payment", name: "Approve Payment" },
      { id: "manage-vendor", name: "Manage Vendor" },
      { id: "export-report", name: "Export Report" },
    ],
    signalSubscriptions: [
      "payment-overdue",
      "budget-threshold",
      "contract-expiring",
      "vendor-risk",
    ],
  },
  sales_rep: {
    role: "Sales Representative",
    department: "Sales",
    industry: "Technology",
    primaryEntities: ["Opportunities", "Accounts", "Leads", "Activities"],
    kpis: [
      { name: "Pipeline Value", value: "$3.8M", trend: "up", unit: "USD" },
      { name: "Win Rate", value: "32%", trend: "up" },
      { name: "Avg Deal Size", value: "$125K", trend: "neutral", unit: "USD" },
      { name: "Pending Approvals", value: "2", trend: "neutral" },
    ],
    defaultView: "board",
    availableViews: ["Pipeline", "My Leads", "Accounts", "Activities", "Forecasts"],
    capabilities: [
      { id: "create-opportunity", name: "Create Opportunity" },
      { id: "qualify-lead", name: "Qualify Lead" },
      { id: "log-activity", name: "Log Activity" },
      { id: "request-approval", name: "Request Approval" },
    ],
    signalSubscriptions: ["deal-risk", "lead-scored", "renewal-due", "competitor-activity"],
  },
  engineer: {
    role: "Software Engineer",
    department: "Engineering",
    industry: "Technology",
    primaryEntities: ["Tasks", "Bugs", "Pull Requests", "Deployments"],
    kpis: [
      { name: "Active Tasks", value: "5", trend: "neutral" },
      { name: "PR Review Queue", value: "3", trend: "up" },
      { name: "Deployment Success", value: "99.2%", trend: "up" },
      { name: "On-Call Incidents", value: "1", trend: "down" },
    ],
    defaultView: "board",
    availableViews: ["Sprint Board", "My Queue", "Pull Requests", "Deployments", "Incidents"],
    capabilities: [
      { id: "create-task", name: "Create Task" },
      { id: "open-pr", name: "Open PR" },
      { id: "deploy", name: "Deploy" },
      { id: "incident-response", name: "Incident Response" },
    ],
    signalSubscriptions: [
      "test-failure",
      "deployment-alert",
      "performance-degradation",
      "security-alert",
    ],
  },
};

export function RoleBasedWorkbench({
  userRole = "finance_manager",
  userDepartment: _userDepartment = "Finance",
  userIndustry: _userIndustry = "Technology",
}: RoleBasedWorkbenchProps) {
  // In production, this would query the Spine for the projection manifest
  const manifest = useMemo(() => {
    return exampleProjections[userRole] || exampleProjections.finance_manager;
  }, [userRole]);

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{manifest.role}</h1>
            <p className="text-muted-foreground mt-1">
              {manifest.department}
              {manifest.industry && ` • ${manifest.industry}`}
            </p>
          </div>
          <Badge>{manifest.role}</Badge>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {manifest.kpis.map((kpi) => (
          <Card key={kpi.name} className="bg-card border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                <p className="text-sm text-muted-foreground">{kpi.name}</p>
                {kpi.trend && (
                  <div
                    className={`text-xs font-medium ${
                      kpi.trend === "up"
                        ? "text-orange-600"
                        : kpi.trend === "down"
                          ? "text-green-600"
                          : "text-muted-foreground"
                    }`}
                  >
                    {kpi.trend === "up"
                      ? "↑ Increasing"
                      : kpi.trend === "down"
                        ? "↓ Decreasing"
                        : "→ Stable"}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Primary Entities */}
      <Card>
        <CardHeader>
          <CardTitle>Primary Entities</CardTitle>
          <CardDescription>What this role manages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {manifest.primaryEntities.map((entity) => (
              <Badge key={entity} variant="secondary">
                {entity}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Views */}
      <Card>
        <CardHeader>
          <CardTitle>Views</CardTitle>
          <CardDescription>Available perspectives on your work</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={manifest.defaultView} className="w-full">
            <TabsList
              className="grid w-full gap-2"
              style={{
                gridTemplateColumns: `repeat(${Math.min(manifest.availableViews.length, 5)}, 1fr)`,
              }}
            >
              {manifest.availableViews.slice(0, 5).map((view) => (
                <TabsTrigger key={view} value={view.toLowerCase().replace(/\s+/g, "-")}>
                  {view}
                </TabsTrigger>
              ))}
            </TabsList>
            {manifest.availableViews.map((view) => (
              <TabsContent
                key={view}
                value={view.toLowerCase().replace(/\s+/g, "-")}
                className="mt-4"
              >
                <div className="p-8 bg-muted/30 rounded-lg border border-dashed text-center">
                  <p className="text-muted-foreground">{view} view would render here</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Connected to Spine projection engine
                  </p>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Capabilities */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
          <CardDescription>What you can do in this role</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {manifest.capabilities.map((capability) => (
              <Button
                key={capability.id}
                variant="outline"
                className="h-auto flex flex-col items-center justify-center gap-2 py-3"
              >
                <span className="text-sm font-medium">{capability.name}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Signal Subscriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Signals Monitored</CardTitle>
          <CardDescription>Twin alerts you when these things happen</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {manifest.signalSubscriptions.map((signal) => (
              <div key={signal} className="flex items-center gap-2 text-sm">
                <span className="h-2 w-2 rounded-full bg-primary"></span>
                <span className="text-muted-foreground capitalize">
                  {signal.replace(/-/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Spine Connection Status */}
      <div className="p-4 bg-muted/30 rounded-lg border border-muted-foreground/20">
        <p className="text-xs text-muted-foreground">
          <strong>Spine Status:</strong> Connected • Projection: {manifest.role} • Domain: Work +
          Governance
        </p>
      </div>
    </div>
  );
}
