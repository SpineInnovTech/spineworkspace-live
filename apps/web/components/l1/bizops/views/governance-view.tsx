"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Shield,
  MessageSquare,
  Zap,
  FileText,
  Lock,
  Activity,
  Settings,
} from "lucide-react"

const UNBOUND = "—"

export function GovernanceView() {
  const { status } = useHydrateProjection<Record<string, unknown>>("bizops");

  if (!shouldRenderView(status)) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary flex-shrink-0" />
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Governance</h1>
          </div>
          <p className="text-base text-muted-foreground max-w-3xl">
            Trust layer: approvals, audit trail, and policy gates from authorized govern projections
          </p>
        </div>
        <ProjectionStateView
          state={status.state}
          message={
            status.message ??
            "Governance audit and policy data appear when govern runtime and Spine reads are bound."
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary flex-shrink-0" />
          <h1 className="text-3xl font-bold text-foreground tracking-tight">
            Governance
          </h1>
        </div>
        <p className="text-base text-muted-foreground max-w-3xl">
          Trust layer: Governor Slack, AI-Relay Gateway, Audit Trail, and Policy Gates
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Governor Slack
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Status</span>
                <span>{UNBOUND}</span>
              </div>
              <div className="flex justify-between">
                <span>Pending</span>
                <span>{UNBOUND}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-500" />
              AI-Relay Gateway
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Status</span>
                <span>{UNBOUND}</span>
              </div>
              <div className="flex justify-between">
                <span>Today</span>
                <span>{UNBOUND}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-5 w-5 text-warning" />
              Audit Trail
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Total events</span>
                <span>{UNBOUND}</span>
              </div>
              <div className="flex justify-between">
                <span>Today</span>
                <span>{UNBOUND}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="h-5 w-5 text-danger" />
              Policy Gates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Active policies</span>
                <span>{UNBOUND}</span>
              </div>
              <div className="flex justify-between">
                <span>Rules</span>
                <span>{UNBOUND}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Audit Log
              </span>
              <Button variant="outline" size="sm" disabled>
                View All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectionStateView
              state="empty"
              message="No audit events in this projection yet. Govern service audit API is not bound on this surface."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Policy Gates
              </span>
              <Button variant="outline" size="sm" disabled>
                Configure
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectionStateView
              state="empty"
              message="No policy gates loaded. Bind govern policy projections to list enforced rules."
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Governance Principles (v11.0)</CardTitle>
          <CardDescription>Security, auditability, and policy enforcement built into every stage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Governor Slack</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Slack Triage Center for real-time oversight, intake, and approvals. Human-in-the-loop control plane.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-purple-500" />
                <h3 className="font-semibold">AI-Relay Gateway</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Single audited gateway for all AI calls and integrations. Ensures traceability and policy compliance.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-warning" />
                <h3 className="font-semibold">Audit Trail (AuditLog)</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Immutable history of every action: actor, entity, diffs, timestamps, metadata. 7-year retention.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="h-5 w-5 text-danger" />
                <h3 className="font-semibold">Policy Gates</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                RBAC, PII controls, write-back restrictions. All outbound writes go through approval gates.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
