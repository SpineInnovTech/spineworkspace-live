import { CheckCircle2, XCircle } from "lucide-react";

import { Badge, consoleFieldLabelClass } from "@spineworkspace/design-system";

import type { FabricLaneArtifact } from "@/lib/fabric-artifact";

function ResultBadge({ result }: { result: "PASS" | "FAIL" | "NOT_EVALUATED" }) {
  if (result === "NOT_EVALUATED") {
    return (
      <Badge variant="outline" className="text-[11px]">
        not evaluated
      </Badge>
    );
  }
  return (
    <Badge variant={result === "PASS" ? "success" : "error"} className="text-[11px]">
      {result}
    </Badge>
  );
}

function StatusIcon({ equal }: { equal: boolean }) {
  return equal ? (
    <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden />
  ) : (
    <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden />
  );
}

export function FabricChecks({ artifact }: { artifact: FabricLaneArtifact }) {
  const { equivalence, capabilityParity } = artifact;
  const failingComparisons = equivalence.comparisons.filter((row) => !row.equal);
  const failingCapabilities = capabilityParity.rows.filter((row) => !row.equal);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section
        aria-labelledby="fabric-equivalence-heading"
        className="rounded-lg border border-border bg-card p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="fabric-equivalence-heading" className="text-sm font-semibold leading-6 tracking-tight text-foreground">
            Gateway / web equivalence
          </h2>
          <ResultBadge result={equivalence.result} />
        </div>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Compiled values compared against the runtime authority the services actually read. A
          mismatch here is the difference between canonical YAML, the compiled artifact, and the
          deployed revision.
        </p>

        {equivalence.comparisons.length === 0 ? (
          <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-sm leading-6 text-muted-foreground">
            {equivalence.note ?? "No equivalence comparisons were recorded for this lane."}
          </p>
        ) : (
          <>
            <ul className="mt-3 divide-y divide-border rounded-md border border-border bg-muted">
              {equivalence.comparisons.map((row) => (
                <li key={row.key} className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <StatusIcon equal={row.equal} />
                    <span className="min-w-0 flex-1 truncate font-mono text-sm leading-6 text-foreground">
                      {row.key}
                    </span>
                  </div>
                  <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 pl-5.5">
                    <dt className={consoleFieldLabelClass}>compiled</dt>
                    <dd className="truncate font-mono text-sm leading-6 text-foreground" title={row.compiled}>
                      {row.compiled || "—"}
                    </dd>
                    <dt className={consoleFieldLabelClass}>runtime</dt>
                    <dd
                      className="truncate font-mono text-sm leading-6 text-foreground"
                      title={row.runtimeAuthority}
                    >
                      {row.runtimeAuthority || "—"}
                    </dd>
                  </dl>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {equivalence.comparisons.length - failingComparisons.length} of{" "}
              {equivalence.comparisons.length} comparisons match.
            </p>
          </>
        )}
      </section>

      <section
        aria-labelledby="fabric-parity-heading"
        className="rounded-lg border border-border bg-card p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="fabric-parity-heading" className="text-sm font-semibold leading-6 tracking-tight text-foreground">
            Capability parity
          </h2>
          <ResultBadge result={capabilityParity.result} />
        </div>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Every semantic capability declared in the fabric must also exist in the legacy registry
          before the fabric can take over as authority.
        </p>

        {capabilityParity.rows.length === 0 ? (
          <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-sm leading-6 text-muted-foreground">
            No capability manifests were compiled for this lane.
          </p>
        ) : (
          <>
            <ul className="mt-3 divide-y divide-border rounded-md border border-border bg-muted">
              {capabilityParity.rows.map((row) => (
                <li
                  key={row.capabilityId}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <StatusIcon equal={row.equal} />
                    <span className="truncate font-mono text-sm leading-6 text-foreground">
                      {row.capabilityId}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {row.policyRef ? (
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {row.policyRef}
                      </Badge>
                    ) : null}
                    <Badge variant={row.inLegacyRegistry ? "secondary" : "warning"} className="text-[11px]">
                      {row.inLegacyRegistry ? "in registry" : "missing"}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {capabilityParity.rows.length - failingCapabilities.length} of{" "}
              {capabilityParity.rows.length} capabilities present in the legacy registry.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
