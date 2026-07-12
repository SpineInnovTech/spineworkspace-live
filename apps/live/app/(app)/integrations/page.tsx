"use client";

import Link from "next/link";
import { Plug, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { ConnectionRow } from "@/components/patterns/connection-row";
import { StatTile } from "@/components/patterns/stat-tile";
import { seedConnections, seedConnectors } from "@/lib/data/seed/connectors";

export default function IntegrationManagerPage() {
  const connectedCount = seedConnections.filter((c) => c.status === "connected" || c.status === "hydrating").length;
  const actionRequiredCount = seedConnections.filter((c) => c.status === "action_required" || c.status === "error").length;

  return (
    <PageShell>
      <PageHeader
        eyebrow="Operate"
        title="Integration Manager"
        description="Owns the experience for connecting providers. Execution, credentials, and scopes are enforced behind platform contracts — this surface only orchestrates the user journey."
        actions={
          <Link href="/marketplace">
            <Button className="gap-2">
              <Store className="size-4" />
              Browse Marketplace
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Active connections" value={connectedCount} icon={<Plug className="size-4" />} />
        <StatTile label="Needs attention" value={actionRequiredCount} />
        <StatTile label="Available connectors" value={seedConnectors.length} />
      </div>

      <Card className="p-5">
        <h2 className="font-semibold text-foreground">Your connections</h2>
        <div className="mt-4 space-y-2.5">
          {seedConnections.map((connection) => {
            const connector = seedConnectors.find((c) => c.id === connection.connectorId);
            if (!connector) return null;
            return <ConnectionRow key={connection.id} connector={connector} connection={connection} />;
          })}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-foreground">Add more connectors</h2>
            <p className="text-sm text-muted-foreground">Explore the marketplace to bring more systems into the Spine.</p>
          </div>
          <Link href="/marketplace">
            <Button variant="outline" className="gap-1.5">
              Open Marketplace
            </Button>
          </Link>
        </div>
      </Card>
    </PageShell>
  );
}
