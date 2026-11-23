import { Badge, consoleFieldLabelClass } from "@spineworkspace/design-system/primitives";

import { shortSha, type FabricLaneArtifact } from "@/lib/fabric-artifact";

function ProvenanceRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-border py-2.5 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className={consoleFieldLabelClass}>{label}</dt>
      <dd className="min-w-0 text-right">
        <span className="break-all font-mono text-sm leading-6 text-foreground" title={value}>
          {value}
        </span>
        {hint ? <span className="mt-0.5 block text-sm leading-6 text-muted-foreground">{hint}</span> : null}
      </dd>
    </div>
  );
}

export function FabricProvenance({ artifact }: { artifact: FabricLaneArtifact }) {
  const { provenance } = artifact;

  return (
    <section
      aria-labelledby="fabric-provenance-heading"
      className="rounded-lg border border-border bg-card p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="fabric-provenance-heading" className="text-sm font-semibold leading-6 tracking-tight text-foreground">
          Provenance
        </h2>
        <Badge variant="outline" className="font-mono text-[11px]">
          {provenance.compilerVersion}
        </Badge>
      </div>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
        Bootstrap and discovery definitions compile into one effective identity. The Gateway boots
        from this same bundle, so these hashes describe the configuration the runtime actually
        loaded.
      </p>

      <dl className="mt-3">
        <ProvenanceRow label="Environment" value={provenance.environment} />
        <ProvenanceRow
          label="Code SHA"
          value={provenance.codeSha ?? "not recorded"}
          hint={provenance.codeSha ? undefined : "The compiler ran outside a Git checkout."}
        />
        <ProvenanceRow
          label="Environment config SHA"
          value={provenance.envConfigSha}
          hint="Bootstrap fabric: environments, deployments, services, routes."
        />
        <ProvenanceRow
          label="Host discovery SHA"
          value={provenance.hostDiscoverySha || "not recorded"}
          hint="Discovery fabric: host-derived manifests."
        />
        <ProvenanceRow
          label="Effective config SHA"
          value={provenance.effectiveConfigSha}
          hint="Combined identity of both fabrics."
        />
      </dl>

      <p className="mt-3 font-mono text-sm leading-6 text-muted-foreground">
        {shortSha(provenance.effectiveConfigSha, 16)} · {provenance.sourceDefinitions.length}{" "}
        source definitions
      </p>
    </section>
  );
}
