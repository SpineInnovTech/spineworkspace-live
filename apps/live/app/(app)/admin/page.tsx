"use client";

import { Blocks, Building2, ShieldAlert, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { StatTile } from "@/components/patterns/stat-tile";
import { StatusBadge } from "@/components/patterns/status-badge";
import { seedConnectorRegistry, seedTenants } from "@/lib/data/seed/admin";
import type { AdminConnectorRegistryEntry, AdminTenantSummary } from "@/lib/data/types";

const tenantStatusTone: Record<AdminTenantSummary["status"], "success" | "info" | "error"> = {
  active: "success",
  trial: "info",
  suspended: "error",
};

const registryStatusTone: Record<AdminConnectorRegistryEntry["status"], "success" | "warning" | "neutral"> = {
  ga: "success",
  beta: "warning",
  deprecated: "neutral",
};

export default function PlatformAdminPage() {
  const totalSeats = seedTenants.reduce((s, t) => s + t.seats, 0);
  const activeTenants = seedTenants.filter((t) => t.status === "active").length;
  const totalConnections = seedTenants.reduce((s, t) => s + t.activeConnections, 0);

  return (
    <PageShell>
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-500/10 dark:text-amber-400">
        <ShieldAlert className="size-4 shrink-0" />
        Platform Admin — visible only to IntegrateWise operators, not workspace members.
      </div>

      <PageHeader
        eyebrow="Manage"
        title="Platform Admin"
        description="Product-side oversight of tenants and the connector registry. Mutations here are platform actions, not workspace-scoped ones."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatTile label="Tenants" value={seedTenants.length} icon={<Building2 className="size-4" />} />
        <StatTile label="Active tenants" value={activeTenants} />
        <StatTile label="Total seats" value={totalSeats} icon={<Users className="size-4" />} />
        <StatTile label="Active connections" value={totalConnections} icon={<Blocks className="size-4" />} />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">Tenants</h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workspace</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Connections</TableHead>
                <TableHead>Seats</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seedTenants.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell className="font-medium text-foreground">{tenant.name}</TableCell>
                  <TableCell className="capitalize text-muted-foreground">{tenant.plan}</TableCell>
                  <TableCell className="text-muted-foreground">{tenant.activeConnections}</TableCell>
                  <TableCell className="text-muted-foreground">{tenant.seats}</TableCell>
                  <TableCell>
                    <StatusBadge label={tenant.status} tone={tenantStatusTone[tenant.status]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-semibold text-foreground">Connector registry</h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Connector</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Installs</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seedConnectorRegistry.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium text-foreground">{entry.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{entry.version}</TableCell>
                  <TableCell className="text-muted-foreground">{entry.installs.toLocaleString()}</TableCell>
                  <TableCell>
                    <StatusBadge label={entry.status.toUpperCase()} tone={registryStatusTone[entry.status]} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </PageShell>
  );
}
