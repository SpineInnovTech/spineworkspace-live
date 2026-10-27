"use client";

import { useState } from "react";
import { Badge, Banner, Button, GrantBadge, Panel } from "@spineworkspace/one-access-ui";
import { ConnectorSubpage } from "../../components/subpage";
import { GRANTS, type Grant } from "../../lib/fixtures";

export default function GrantsPage() {
  const [grants, setGrants] = useState<Grant[]>(GRANTS);

  const revoke = (id: string) => {
    setGrants((prev) => prev.map((g) => (g.id === id ? { ...g, status: "revoked" as const } : g)));
  };

  return (
    <ConnectorSubpage
      active="grants"
      title="Grants"
      description="Scoped, expiring access tokens issued to hosts. Revoking a grant takes effect immediately (mock)."
    >
      <Banner variant="info" title="Scoped access model">
        Grants carry explicit scope (e.g. stripe.read) and an expiry. They never expose the
        underlying provider credentials.
      </Banner>
      <div className="space-y-3">
        {grants.map((grant) => (
          <Panel key={grant.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{grant.audience}</p>
                <GrantBadge status={grant.status} />
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {grant.connection} · {grant.subject} · {grant.purpose}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Issued {grant.issued} · expires {grant.expires} · last use {grant.lastUse}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {grant.scopes.map((s) => (
                  <Badge key={s} variant="primary">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
            {grant.status === "active" ? (
              <Button variant="secondary" onClick={() => revoke(grant.id)}>
                Revoke
              </Button>
            ) : (
              <GrantBadge status={grant.status} />
            )}
          </Panel>
        ))}
      </div>
    </ConnectorSubpage>
  );
}
