import Link from "next/link";
import { AlertTriangle, GitBranch, Layers, ShieldCheck, Terminal } from "lucide-react";

import { Badge } from "@spineworkspace/design-system/components/ui/badge";

import { shortSha, type FabricReadModel } from "@/lib/fabric-artifact";

import { FabricChecks } from "./fabric-checks";
import { FabricManifestInventory } from "./fabric-manifest-inventory";
import { FabricProvenance } from "./fabric-provenance";

function Stat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </div>
      <p className="mt-2 truncate font-mono text-lg font-semibold tracking-tight text-foreground" title={value}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function LaneSwitcher({
  lane,
  availableLanes,
}: {
  lane: string;
  availableLanes: string[];
}) {
  if (availableLanes.length <= 1) return null;

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Compiled lane">
      <span className="text-xs text-muted-foreground">Lane</span>
      {availableLanes.map((option) => (
        <Link
          key={option}
          href={`/platform/configuration-fabric?lane=${encodeURIComponent(option)}`}
          aria-current={option === lane ? "true" : undefined}
          className={
            option === lane
              ? "rounded-full border border-primary bg-primary px-2.5 py-1 font-mono text-xs text-primary-foreground"
              : "rounded-full border border-border bg-background px-2.5 py-1 font-mono text-xs text-muted-foreground hover:bg-muted"
          }
        >
          {option}
        </Link>
      ))}
    </div>
  );
}

function Unavailable({ notice, availableLanes }: { notice: string; availableLanes: string[] }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center"
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-amber-600">
        <AlertTriangle className="size-5" aria-hidden />
      </div>
      <p className="text-sm font-medium text-foreground">No compiled configuration to show</p>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{notice}</p>
      {availableLanes.length > 0 ? (
        <p className="font-mono text-xs text-muted-foreground">
          Compiled lanes: {availableLanes.join(", ")}
        </p>
      ) : null}
      <code className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground">
        pnpm fabric:compile
      </code>
    </div>
  );
}

export function FabricSurface({ model }: { model: FabricReadModel }) {
  if (model.state === "unavailable") {
    return <Unavailable notice={model.notice} availableLanes={model.availableLanes} />;
  }

  const { artifact, lane, availableLanes } = model;
  const checksPass =
    artifact.equivalence.result !== "FAIL" && artifact.capabilityParity.result === "PASS";
  const checksEvaluated = artifact.equivalence.result !== "NOT_EVALUATED";
  const lensEntries = Object.entries(artifact.lenses);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LaneSwitcher lane={lane} availableLanes={availableLanes} />
        <Badge
          variant={!checksEvaluated ? "outline" : checksPass ? "success" : "warning"}
          className="text-[10px]"
        >
          {!checksEvaluated
            ? "Equivalence not evaluated for this lane"
            : checksPass
              ? "Checks passing"
              : "Checks need attention"}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Lane"
          value={artifact.environment}
          hint={`${artifact.layers.length} configuration layers`}
          icon={Layers}
        />
        <Stat
          label="Compiler"
          value={artifact.provenance.compilerVersion}
          hint="Single compiler, one artifact"
          icon={Terminal}
        />
        <Stat
          label="Effective config"
          value={shortSha(artifact.provenance.effectiveConfigSha, 12)}
          hint="Combined bootstrap + discovery identity"
          icon={GitBranch}
        />
        <Stat
          label="Definitions"
          value={String(artifact.manifests.length)}
          hint={`${artifact.effectiveSections.length} effective sections`}
          icon={ShieldCheck}
        />
      </div>

      <FabricProvenance artifact={artifact} />

      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="fabric-layers-heading"
          className="rounded-xl border border-border bg-card p-5"
        >
          <h2 id="fabric-layers-heading" className="text-sm font-semibold text-foreground">
            Layer stack
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Resolution order: base, then environment overlay, then deployment overlay. Later layers
            win.
          </p>
          {artifact.layers.length === 0 ? (
            <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
              No layers were recorded for this lane.
            </p>
          ) : (
            <ol className="mt-3 flex flex-col gap-1.5">
              {artifact.layers.map((layer, index) => (
                <li
                  key={`${layer}-${index}`}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-background px-3 py-2"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10px] text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="truncate font-mono text-xs text-foreground">{layer}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section
          aria-labelledby="fabric-vars-heading"
          className="rounded-xl border border-border bg-card p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="fabric-vars-heading" className="text-sm font-semibold text-foreground">
              Generated deployment variables
            </h2>
            <Badge variant="outline" className="text-[10px]">
              names only
            </Badge>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            Outputs of the compiler, not sources of truth. Values are never rendered here — they
            include lane secrets and provider endpoints.
          </p>
          {artifact.deploymentVarNames.length === 0 ? (
            <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
              This lane generates no deployment variables.
            </p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {artifact.deploymentVarNames.map((name) => (
                <li
                  key={name}
                  className="rounded-md border border-border bg-background px-2 py-1 font-mono text-[11px] text-muted-foreground"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <FabricManifestInventory manifests={artifact.manifests} />

      <section
        aria-labelledby="fabric-lenses-heading"
        className="rounded-xl border border-border bg-card p-5"
      >
        <h2 id="fabric-lenses-heading" className="text-sm font-semibold text-foreground">
          Lenses
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Host-facing entry points compiled from the fabric. Each lens maps a projection to a host
          template.
        </p>
        {lensEntries.length === 0 ? (
          <p className="mt-3 rounded-md border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
            No lenses are compiled for this lane.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Lens
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Projection
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Host template
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Flow
                  </th>
                </tr>
              </thead>
              <tbody>
                {lensEntries.map(([key, lens]) => (
                  <tr key={key} className="border-b border-border last:border-b-0">
                    <td className="py-2 pr-4">
                      <span className="font-medium text-foreground">{lens.label}</span>
                      <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                        {key}
                      </span>
                    </td>
                    <td className="py-2 pr-4 font-mono text-muted-foreground">
                      {lens.projectionId}
                    </td>
                    <td className="py-2 pr-4 font-mono text-muted-foreground">
                      {lens.hostTemplate}
                    </td>
                    <td className="py-2 font-mono text-muted-foreground">
                      {lens.descopeFlowRef ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <FabricChecks artifact={artifact} />

      <section className="rounded-xl border border-border bg-muted/30 p-5">
        <h2 className="text-sm font-semibold text-foreground">Changing configuration</h2>
        <p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">
          Definitions are declarative and versioned in Git. A known behavior or binding change is a
          YAML edit reviewed through a pull request, then recompiled — never a hand edit of a
          generated artifact and never a change made from this surface.
        </p>
        <ol className="mt-3 flex flex-col gap-1.5 text-xs text-muted-foreground">
          <li>
            <span className="font-mono text-foreground">1.</span> Edit the manifest under{" "}
            <code className="font-mono text-foreground">config/</code>.
          </li>
          <li>
            <span className="font-mono text-foreground">2.</span> Run{" "}
            <code className="font-mono text-foreground">pnpm fabric:check</code> to validate,
            compile, and prove equivalence.
          </li>
          <li>
            <span className="font-mono text-foreground">3.</span> Merge through the release lane; the
            Gateway boots the new bundle and this page shows the new hashes.
          </li>
        </ol>
      </section>
    </div>
  );
}
