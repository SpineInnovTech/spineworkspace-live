import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { StatusBadge } from "@/components/patterns/status-badge";
import type { Connection, Connector } from "@/lib/data/types";
import { connectionStatusMeta } from "@/lib/status-tone";
import { connectionPathMeta } from "@/lib/connection-paths";

interface ConnectorCardProps {
  connector: Connector;
  connection?: Connection;
}

export function ConnectorCard({ connector, connection }: ConnectorCardProps) {
  const statusMeta = connection ? connectionStatusMeta[connection.status] : null;

  return (
    <Link href={`/integrations/${connector.id}`} className="group block">
      <Card className="h-full p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5">
        <div className="flex items-start justify-between">
          <ConnectorIcon token={connector.logoToken} size="lg" />
          <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="mt-4 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground">{connector.name}</h3>
            {connector.popular && (
              <Badge variant="secondary" className="rounded-full">Popular</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{connector.description}</p>
          <Badge variant="outline" className="rounded-full font-normal text-muted-foreground">
            {connectionPathMeta[connector.connectionPath].label}
          </Badge>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {statusMeta ? (
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          ) : (
            <StatusBadge label="Not connected" tone="neutral" />
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Zap className="size-3 text-primary" />
            {connector.capabilities.length} capabilities
          </span>
        </div>
      </Card>
    </Link>
  );
}
