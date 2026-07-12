import Link from "next/link";
import { ChevronRight, Zap } from "lucide-react";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { StatusBadge } from "@/components/patterns/status-badge";
import type { Connection, Connector } from "@/lib/data/types";
import { connectionStatusMeta } from "@/lib/status-tone";
import { formatRelativeTime } from "@/lib/format";

interface ConnectionRowProps {
  connector: Connector;
  connection: Connection;
}

export function ConnectionRow({ connector, connection }: ConnectionRowProps) {
  const statusMeta = connectionStatusMeta[connection.status];

  return (
    <Link
      href={`/integrations/${connector.id}`}
      className="flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/30 hover:bg-accent/40"
    >
      <ConnectorIcon token={connector.logoToken} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-foreground">{connector.name}</p>
          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
        </div>
        <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          <span className="truncate">
            {connection.accountLabel ?? "No account linked"}
            {connection.lastSyncedAt && ` · synced ${formatRelativeTime(connection.lastSyncedAt)}`}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Zap className="size-3 text-primary" />
            {connector.capabilities.length}
          </span>
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
