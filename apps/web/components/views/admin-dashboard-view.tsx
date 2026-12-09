"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Users, Activity, AlertTriangle, TrendingUp } from "lucide-react";
import { resolveSharedConnectionsHref } from "@/lib/platform/shared-connections-surface";

interface AdminDashboardViewProps {
  identity?: {
    name: string | null;
    email: string | null;
    tenantName: string | null;
    membershipRole: string | null;
  };
}

const METRICS = [
  { label: "Total Users", icon: Users },
  { label: "Integrations Health", icon: Activity },
  { label: "Policy Violations", icon: AlertTriangle },
  { label: "System Uptime", icon: TrendingUp },
];

export function AdminDashboardView({ identity }: AdminDashboardViewProps) {
  const connections = resolveSharedConnectionsHref();
  const sections = [
    {
      value: "integrations",
      label: "Integrations",
      title: "Integration Health Status",
      message: "Integration health records are not available on this page.",
      href: connections.href,
      external: connections.external,
    },
    { value: "users", label: "Users", title: "User Management", message: "User management records are not available on this page.", href: "/admin/users", external: false },
    { value: "governance", label: "Governance", title: "Governance", message: "Governance records are not available on this page.", href: "/platform/governance", external: false },
    { value: "audit", label: "Audit Logs", title: "Audit Trail", message: "Audit records are not available on this page.", href: "/admin/audit", external: false },
    { value: "settings", label: "Settings", title: "System Settings", message: "System setting values are not available on this page.", href: "/workspace/settings", external: false },
  ];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Admin Console</h1>
        <p className="text-muted-foreground">Governance, user management, and system health monitoring</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Verified workspace membership</CardTitle></CardHeader>
        <CardContent>
          {identity ? (
            <dl className="grid gap-3 sm:grid-cols-3">
              <div><dt className="text-sm text-muted-foreground">Signed in</dt><dd>{identity.name || identity.email || "Name unavailable"}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Organization</dt><dd>{identity.tenantName || "Organization name unavailable"}</dd></div>
              <div><dt className="text-sm text-muted-foreground">Membership</dt><dd>{identity.membershipRole || "Membership unavailable"}</dd></div>
            </dl>
          ) : <p className="text-sm text-muted-foreground">Identity details unavailable.</p>}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {METRICS.map(({ label, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <Icon aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-semibold">Not available</div>
              <p className="text-xs text-muted-foreground">No verified metric is supplied to this page.</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="integrations" className="space-y-4">
        <TabsList>{sections.map((section) => <TabsTrigger key={section.value} value={section.value}>{section.label}</TabsTrigger>)}</TabsList>
        {sections.map((section) => (
          <TabsContent key={section.value} value={section.value} className="space-y-4">
            <Card>
              <CardHeader><CardTitle>{section.title}</CardTitle><CardDescription>{section.message}</CardDescription></CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3">
                <Link
                  href={section.href}
                  className="text-sm text-primary underline"
                  target={section.external ? "_blank" : undefined}
                  rel={section.external ? "noreferrer" : undefined}
                >
                  Open {section.label}
                </Link>
                <Button variant="outline" disabled>Data controls unavailable</Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
