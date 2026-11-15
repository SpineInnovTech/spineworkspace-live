interface ConnectionLane {
  id: string;
  name: string;
  owner: string;
  examples: string;
  status: string;
  execution: string;
}

const LANES: readonly ConnectionLane[] = [
  {
    id: "host",
    name: "Host-controlled connections",
    owner: "The host or customer environment retains its connection",
    examples: "Supported connections exposed by ChatGPT or another authorized host",
    status: "Requires host authorization",
    execution:
      "A reported connection does not grant access. Use the host's supported route with verified scope; governed actions still require approval.",
  },
  {
    id: "provider-layer",
    name: "Managed provider routes",
    owner: "The configured provider manages its connection",
    examples: "Existing managed resolver integrations, including the Nango path",
    status: "Availability checked per request",
    execution:
      "Available only when the requested capability, account, scopes and policy are verified. A configured adapter is not proof of a working user grant.",
  },
  {
    id: "native",
    name: "Native adapters",
    owner: "SpineWorkspace manages the configured adapter",
    examples: "Compatibility paths allowed by capability policy",
    status: "Policy-dependent fallback",
    execution:
      "Considered after eligible host and managed routes. An authorization denial is terminal and cannot be bypassed by switching adapters.",
  },
  {
    id: "vercel-connect",
    name: "Vercel Connect",
    owner: "Vercel holds the grant; the app requests short-lived tokens",
    examples: "Connectors attached to this Vercel project",
    status: "Live acceptance pending",
    execution:
      "The initial Notion lifecycle stores each user's connection intent separately and checks provider authorization. It does not enable data sync or feed the legacy execution resolver.",
  },
];

const FLOW: readonly { title: string; detail: string }[] = [
  {
    title: "Identify",
    detail:
      "Verify the signed-in person, active tenant membership and workspace before accessing an owned connection.",
  },
  {
    title: "Authorize",
    detail:
      "A provider registration and each user's consent are separate. Check the current authorization; a saved intent or connection report is not a grant.",
  },
  {
    title: "Resolve",
    detail:
      "Prefer an eligible host route, then a managed provider, then a policy-permitted native adapter. Stop on authorization denial.",
  },
  {
    title: "Verify data",
    detail:
      "Show real source identifiers and retrieval time when data is read. Provider authorization alone is not evidence that data reached the workspace.",
  },
  {
    title: "Govern changes",
    detail:
      "Consequential actions require the approved execution path and verified readback. Observations become shared business context only through the governed ingestion or promotion path.",
  },
];

export function ConnectionModel() {
  return (
    <section
      aria-labelledby="connection-model"
      className="flex flex-col gap-6 border-t border-border pt-8"
    >
      <header className="flex flex-col gap-2">
        <h2 id="connection-model" className="text-balance text-lg font-semibold text-foreground">
          Connection ownership and access
        </h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          These are different connection paths, not a live inventory. Their owning environment
          retains the connection. Vercel Connect tokens may be used briefly in server memory, but
          are not stored in Spine or sent to the browser.
        </p>
      </header>

      <ul className="flex flex-col divide-y divide-border rounded-md border border-border">
        {LANES.map((lane) => (
          <li key={lane.id} className="flex flex-col gap-2 p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-medium text-foreground">{lane.name}</h3>
              <span className="rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                {lane.status}
              </span>
            </div>
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-xs leading-relaxed sm:grid-cols-[7rem_1fr]">
              <dt className="text-muted-foreground">Owner</dt>
              <dd className="text-foreground">{lane.owner}</dd>
              <dt className="text-muted-foreground">Examples</dt>
              <dd className="text-foreground">{lane.examples}</dd>
              <dt className="text-muted-foreground">Execution</dt>
              <dd className="text-pretty text-foreground">{lane.execution}</dd>
            </dl>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium text-foreground">Access and verification flow</h3>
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
