"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  GitBranch,
  Layers,
  Network,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@spineworkspace/design-system/components/ui/card";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import { Badge } from "@spineworkspace/design-system/components/ui/badge";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "success" | "warning" | "muted";
}) {
  const toneCls: Record<string, string> = {
    default: "text-foreground",
    success: "text-success",
    warning: "text-warning",
    muted: "text-muted-foreground",
  };
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
          <Icon className={`size-4 ${toneCls[tone]}`} />
        </div>
        <p className={`mt-2 text-2xl font-semibold tracking-tight ${toneCls[tone]}`}>{value}</p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

function QuickAction({
  label,
  description,
  href,
  icon: Icon,
}: {
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

export default function PlatformOverviewPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Platform</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Workspace health, recent activity, and quick actions for your organization.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Workspace" value="Production" hint="Primary workspace" icon={Layers} />
        <StatCard label="Role" value="Operator" hint="Your access level" icon={ShieldCheck} tone="success" />
        <StatCard label="Capabilities" value="12" hint="Available to this workspace" icon={Zap} />
        <StatCard label="Integrations" value="4" hint="Connected services" icon={Network} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Activity className="size-4 text-muted-foreground" />
              Recent activity
            </CardTitle>
            <CardDescription>Latest events in this workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { actor: "System", action: "Workspace initialized", time: "Just now" },
                { actor: "You", action: "Signed in to Platform", time: "Just now" },
                { actor: "System", action: "Discovery projection refreshed", time: "Just now" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-2.5">
                  <span className="size-2 shrink-0 rounded-full bg-primary" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="font-medium">{item.actor}</span>{" "}
                    <span className="text-muted-foreground">{item.action}</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" />
                    {item.time}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/platform/audit">
                  View audit log
                  <ArrowRight className="ml-1 size-3.5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick actions</h2>
          <QuickAction label="Connect a capability" description="Browse the ecosystem" href="/platform/connector-marketplace" icon={Network} />
          <QuickAction label="Manage integrations" description="Credentials & sync status" href="/platform/integration-manager" icon={PlugZap} />
          <QuickAction label="Explore knowledge" description="Documents & context" href="/platform/knowledge" icon={Database} />
          <QuickAction label="Invite members" description="Users & roles" href="/platform/users" icon={Users} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Zap className="size-4 text-muted-foreground" />
              Capabilities
            </CardTitle>
            <CardDescription>What this workspace can do</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {[
                { label: "CRM Sync", enabled: true },
                { label: "Knowledge Search", enabled: true },
                { label: "Workflow Automation", enabled: true },
                { label: "Governance Approvals", enabled: false, reason: "Requires admin" },
              ].map((cap) => (
                <li key={cap.label} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                  <span className="text-sm font-medium">{cap.label}</span>
                  <Badge variant={cap.enabled ? "default" : "secondary"} className="text-[10px]">
                    {cap.enabled ? "Enabled" : cap.reason ?? "Disabled"}
                  </Badge>
                </li>
              ))}
            </ul>
            <Button variant="ghost" size="sm" className="mt-3" asChild>
              <Link href="/platform/capability-manager">
                Manage capabilities
                <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="size-4 text-muted-foreground" />
              Governance
            </CardTitle>
            <CardDescription>Approvals and policy status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-3">
                <CheckCircle2 className="size-5 shrink-0 text-success" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">No pending approvals</p>
                  <p className="text-xs text-muted-foreground">All governance queues are clear.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 px-3 py-3">
                <GitBranch className="size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Pipelines healthy</p>
                  <p className="text-xs text-muted-foreground">No sync failures in the last 24 hours.</p>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="mt-3" asChild>
              <Link href="/platform/governance">
                Open governance
                <ArrowRight className="ml-1 size-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-primary/[0.02]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" />
            Getting started
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step 1</p>
              <p className="mt-1 text-sm font-medium">Connect your first capability</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Browse the ecosystem and authorize a connector to start syncing data.</p>
              <Button size="sm" className="mt-3" asChild>
                <Link href="/platform/connector-marketplace">Browse ecosystem</Link>
              </Button>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step 2</p>
              <p className="mt-1 text-sm font-medium">Invite your team</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Add members and assign roles so everyone has the right access.</p>
              <Button size="sm" variant="outline" className="mt-3" asChild>
                <Link href="/platform/users">Manage users</Link>
              </Button>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step 3</p>
              <p className="mt-1 text-sm font-medium">Set up governance</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Configure approval policies for sensitive actions and data access.</p>
              <Button size="sm" variant="outline" className="mt-3" asChild>
                <Link href="/platform/policies">Configure policies</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
