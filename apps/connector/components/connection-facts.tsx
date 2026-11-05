import type { ConnectionFact, ConnectionFacts, FactState } from "@spineworkspace/connector-contracts";

const FACT_ORDER = ["connected", "executable", "ingestible", "persistent"] as const;

const FACT_LABEL: Record<(typeof FACT_ORDER)[number], string> = {
  connected: "Connected",
  executable: "Executable",
  ingestible: "Ingestible",
  persistent: "Persistent",
};

const FACT_HINT: Record<(typeof FACT_ORDER)[number], string> = {
  connected: "A live authorization exists",
  executable: "An enabled capability route resolves through it",
  ingestible: "Granted scopes permit reading source data",
  persistent: "The Spine store read back landed records",
};

function toneFor(key: (typeof FACT_ORDER)[number], state: FactState): string {
  if (state === "yes") return "border-success/40 bg-success/10 text-success";
  if (state === "unknown") return "border-border bg-muted/40 text-muted-foreground";
  // A missing fact is a real gap, not an error — except a withdrawn authorization.
  return key === "connected"
    ? "border-destructive/40 bg-destructive/10 text-destructive"
    : "border-warning/40 bg-warning/10 text-warning";
}

function dotFor(state: FactState): string {
  if (state === "yes") return "bg-success";
  if (state === "unknown") return "border border-muted-foreground/60 bg-transparent";
  return "bg-warning";
}

function stateWord(state: FactState): string {
  if (state === "yes") return "Yes";
  if (state === "no") return "No";
  return "Unverified";
}

function FactCell({
  factKey,
  fact,
}: {
  factKey: (typeof FACT_ORDER)[number];
  fact: ConnectionFact;
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-md border px-3 py-2 ${toneFor(factKey, fact.state)}`}
      title={fact.reason}
    >
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotFor(fact.state)}`} aria-hidden />
        {FACT_LABEL[factKey]}
      </span>
      <span className="text-xs font-medium">{stateWord(fact.state)}</span>
      <span className="text-[11px] leading-4 opacity-80">{fact.reason}</span>
    </div>
  );
}

/**
 * The four independent connection facts, side by side.
 *
 * They are deliberately not collapsed into one status: a connection that is
 * connected but not executable must look different from one that is fully
 * live, and an unverified fact must not read as a negative one.
 */
export function ConnectionFactsStrip({ facts }: { facts: ConnectionFacts }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {FACT_ORDER.map((key) => (
        <FactCell key={key} factKey={key} fact={facts[key]} />
      ))}
    </div>
  );
}

export function ConnectionFactsLegend() {
  return (
    <dl className="grid gap-2 text-xs sm:grid-cols-2 xl:grid-cols-4">
      {FACT_ORDER.map((key) => (
        <div key={key} className="rounded-md border border-border bg-card/60 px-3 py-2">
          <dt className="font-semibold text-foreground">{FACT_LABEL[key]}</dt>
          <dd className="mt-0.5 leading-5 text-muted-foreground">{FACT_HINT[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
