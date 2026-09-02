"use client";

import { useState } from "react";
import { Badge, Button } from "@integratewise/one-access-ui";
import { ConnectorSubpage } from "../../components/subpage";
import { HOST_PROJECTIONS, APP_URLS } from "../../lib/fixtures";
import { ExternalLink, Network, Shield } from "lucide-react";

const HOST_ICONS: Record<string, string> = {
  chatgpt: "C",
  claude: "A",
  "integratewise-web": "W",
  "agent-runtime": "R",
  "mcp-client": "M",
};

export default function HostsPage() {
  const [selected, setSelected] = useState<string | null>(null);

  const totals = HOST_PROJECTIONS.reduce(
    (acc, h) => ({
      connections: acc.connections + h.connections,
      capabilities: acc.capabilities + h.capabilities,
      grants: acc.grants + h.grants,
    }),
    { connections: 0, capabilities: 0, grants: 0 }
  );

  return (
    <ConnectorSubpage
      active="hosts"
      title="Hosts"
      description="Applications and agents that consume shared connections. Each host receives scoped grants — never raw credentials."
      actions={
        <Button variant="secondary">
          <Network className="h-4 w-4" aria-hidden />
          Add host
        </Button>
      }
    >
      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total connections", value: totals.connections },
          { label: "Total capabilities", value: totals.capabilities },
          { label: "Total grants", value: totals.grants },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border border-border bg-card p-4 text-center">
            <p className="text-2xl font-semibold tabular-nums text-foreground">{value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Host cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {HOST_PROJECTIONS.map((host) => {
          const isSelected = selected === host.hostId;
          return (
            <div
              key={host.hostId}
              className={`cursor-pointer rounded-lg border bg-card p-5 text-card-foreground transition-all ${isSelected ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary/40"}`}
              onClick={() => setSelected(isSelected ? null : host.hostId)}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              onKeyDown={(e) => e.key === "Enter" && setSelected(isSelected ? null : host.hostId)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-sm font-bold text-primary">
                    {HOST_ICONS[host.hostId] ?? host.hostName[0]}
                  </span>
                  <h3 className="text-sm font-semibold text-foreground">{host.hostName}</h3>
                </div>
                <Badge variant={host.unsupported > 0 ? "warning" : "success"}>
                  {host.unsupported > 0 ? `${host.unsupported} unsupported` : "All supported"}
                </Badge>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
                {[
                  { label: "Connections", value: host.connections },
                  { label: "Capabilities", value: host.capabilities },
                  { label: "Grants", value: host.grants },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-[11px] text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Expanded detail */}
              {isSelected && (
                <div className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-primary" aria-hidden />
                    Receives scoped JWT grants only — no credentials shared
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`${APP_URLS.connector}/grants?host=${host.hostId}`}
                      className="flex items-center gap-1 text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View grants
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                    <a
                      href={`${APP_URLS.connector}/matrices`}
                      className="flex items-center gap-1 text-primary hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View matrix
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ConnectorSubpage>
  );
}
