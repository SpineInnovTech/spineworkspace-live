import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { StatusBadge } from "@/components/patterns/status-badge";
import type { Connection, Connector } from "@/lib/data/types";
import { connectionStatusMeta } from "@/lib/status-tone";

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
        </div>
        <div className="mt-4">
          {statusMeta ? (
            <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
          ) : (
            <StatusBadge label="Not connected" tone="neutral" />
          )}
        </div>
      </Card>
    </Link>
  );
}
