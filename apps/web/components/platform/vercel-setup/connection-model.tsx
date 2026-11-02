interface ConnectionLane {
  id: string;
  name: string;
  owner: string;
  examples: string;
  reference: string;
  execution: string;
  wired: boolean;
}

const LANES: readonly ConnectionLane[] = [
  {
    id: "host",
    name: "Host-managed",
    owner: "The AI host holds the OAuth grant",
    examples: "ChatGPT, Claude, Perplexity, Cursor, Devin",
    reference: "managed:{provider}:{account}",
    execution: "Runs inside the host. Read verbs pass; writes need approval. The Workbench returns 409 capability_not_executable.",
    wired: true,
  },
  {
    id: "provider-layer",
    name: "Managed provider layer",
    owner: "Composio, Pipedream, or Zapier holds the grant",
    examples: "Pipedrive (cz-crm), Linear (cz-support) through Composio",
    reference: "managed:{provider}:{account}",
    execution: "Same host-managed path. Spine stores identity, status, and scopes only.",
    wired: true,
  },
  {
    id: "nango",
    name: "First-party (Nango)",
    owner: "SpineWorkspace holds custody through Nango",
    examples: "Connections created through the connector service",
    reference: "Raw Nango connection id",
    execution: "Executable through the governed runtime. Always wins over a host report for the same provider.",
    wired: true,
  },
  {
    id: "vercel-connect",
    name: "Vercel Connect",
    owner: "Vercel holds the grant; the app requests short-lived tokens",
    examples: "Connectors attached to this Vercel project",
    reference: "Not projected yet",
    execution: "Attached to the project, but no resolver code reads it. It cannot serve a capability until it reports into tenant_integrations.",
    wired: false,
  },
];

const FLOW: readonly { title: string; detail: string }[] = [
  {
    title: "Report",
    detail:
      "A host calls the MCP tool report_connected_connectors, or POST /api/v1/integrations/host-report. Entries carrying credential-shaped keys are rejected.",
  },
  {
    title: "Project",
    detail:
      "Each entry becomes a tenant-scoped tenant_integrations row. A known account unifies across hosts; an unknown account stays host-scoped as managed:{host}:{provider}.",
  },
  {
    title: "Hydrate",
    detail: "connector-sync is triggered when bound. Otherwise the row waits for the next discovery cycle.",
  },
  {
    title: "Bound",
    detail:
      "Only active or connected rows count as confirmed. The deployed manifest decides which capability ids each provider key may serve.",
  },
  {
    title: "Resolve",
    detail:
      "Precedence is host, then managed, then native. A revoked, expired, or unconfirmed row vetoes; nothing is fuzzy-matched.",
  },
];

export function ConnectionModel() {
  return (
    <section aria-labelledby="connection-model" className="flex flex-col gap-6 border-t border-border pt-8">
      <header className="flex flex-col gap-2">
        <h2 id="connection-model" className="text-balance text-lg font-semibold text-foreground">
          How connections are discovered and used
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          One table, tenant_integrations, is the only source of connectivity. Every lane writes into it, and the gateway
          resolver reads it per tenant. Spine never receives provider credentials.
        </p>
      </header>

      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
        {LANES.map((lane) => (
          <li key={lane.id} className="flex flex-col gap-2 p-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-medium text-foreground">{lane.name}</h3>
              <span
                className={
                  lane.wired
                    ? "rounded border border-border px-1.5 py-0.5 font-mono text-xs text-foreground"
                    : "rounded border border-dashed border-border px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
                }
              >
                {lane.wired ? "in resolver" : "not wired"}
              </span>
            </div>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs leading-relaxed sm:grid-cols-[7rem_1fr]">
              <dt className="text-muted-foreground">Owner</dt>
              <dd className="text-foreground">{lane.owner}</dd>
              <dt className="text-muted-foreground">Examples</dt>
              <dd className="text-foreground">{lane.examples}</dd>
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="font-mono text-foreground">{lane.reference}</dd>
              <dt className="text-muted-foreground">Execution</dt>
              <dd className="text-pretty text-foreground">{lane.execution}</dd>
            </dl>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium text-foreground">Discovery flow</h3>
        <ol className="flex flex-col gap-3">
          {FLOW.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="font-mono text-xs text-muted-foreground" aria-hidden="true">
                {index + 1}
              </span>
              <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground">{step.title}. </span>
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
