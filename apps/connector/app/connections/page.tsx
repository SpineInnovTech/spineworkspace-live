"use client";

import { useState } from "react";
import { Badge, Banner, Button, HealthBadge, Panel } from "@spineworkspace/design-system";
import { ConnectorSubpage } from "../../components/subpage";
import { CONNECTIONS, type Connection } from "../../lib/fixtures";
import { Plus, RefreshCw, Trash2 } from "lucide-react";

function ConnectionCard({
  connection,
  onRemove,
}: {
  connection: Connection;
  onRemove: (id: string) => void;
}) {
  const [granting, setGranting] = useState(false);
  const [granted, setGranted] = useState(false);
  const canGrant = connection.health === "healthy" && !granted;

  return (
    <Panel className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">{connection.provider}</h3>
            <HealthBadge status={connection.health} />
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {connection.account} · {connection.auth}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Refresh ${connection.provider}`}
            className="rounded p-1.5 text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Remove ${connection.provider}`}
            onClick={() => onRemove(connection.id)}
            className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {connection.scopes.map((scope) => (
          <Badge key={scope} variant="primary">
            {scope}
          </Badge>
        ))}
        {connection.hosts.length > 0 && (
          <Badge variant="neutral">
            {connection.hosts.length} host{connection.hosts.length > 1 ? "s" : ""}
          </Badge>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
        <div>
          <dt className="text-muted-foreground">Last sync</dt>
          <dd className="font-medium text-foreground">{connection.sync}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Token expiry</dt>
          <dd className="font-medium text-foreground">{connection.expiry}</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">
          {granted ? "Scoped grant issued" : "Scoped grants only — no credentials shared"}
        </span>
        {granted ? (
          <Badge variant="success">Grant active</Badge>
        ) : (
          <Button
            variant="secondary"
            disabled={!canGrant || granting}
            onClick={() => {
              setGranting(true);
              setTimeout(() => {
                setGranting(false);
                setGranted(true);
              }, 700);
            }}
          >
            {granting ? "Issuing…" : "Issue scoped grant"}
          </Button>
        )}
      </div>
    </Panel>
  );
}

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<Connection[]>(CONNECTIONS);

  const degraded = connections.filter(
    (c) =>
      c.health === "degraded" || c.health === "expired" || c.health === "configuration-required"
  );

  return (
    <ConnectorSubpage
      active="connections"
      title="Connections"
      description="Provider connections owned by your workspace. Scoped grants — not credentials — are issued to approved hosts."
      actions={
        <Button variant="primary">
          <Plus className="h-4 w-4" aria-hidden />
          Add connection
        </Button>
      }
    >
      <Banner variant="info" title="No re-authentication required">
        These connections were authorised once at the team level. Issuing a grant to a new host or
        project does not prompt users to re-authenticate with the provider.
      </Banner>

      {degraded.length > 0 && (
        <Banner
          variant="warning"
          title={`${degraded.length} connection${degraded.length > 1 ? "s" : ""} need attention`}
        >
          Re-authorise or reconfigure to restore access for downstream grants.
        </Banner>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {connections.map((c) => (
          <ConnectionCard
            key={c.id}
            connection={c}
            onRemove={(id) => setConnections((prev) => prev.filter((x) => x.id !== id))}
          />
        ))}
        {connections.length === 0 && (
          <div className="col-span-full flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-muted-foreground">No connections yet</p>
            <Button variant="primary">
              <Plus className="h-4 w-4" aria-hidden />
              Add your first connection
            </Button>
          </div>
        )}
      </div>
    </ConnectorSubpage>
  );
}
