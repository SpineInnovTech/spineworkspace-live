import Link from "next/link";
import { ArrowRight, GitBranch, Layers, ShieldCheck, Terminal } from "lucide-react";

import { consoleFieldLabelClass, Panel } from "@spineworkspace/design-system/primitives";
import { consoleRecordTitleClass } from "@/components/console/console-fields";

import { shortSha, type FabricLaneArtifact } from "@/lib/fabric-artifact";
import { FABRIC_SCREENS, fabricHref } from "@/lib/fabric-screens";

import { checksStatus } from "./fabric-frame";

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
    <div className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className={consoleFieldLabelClass}>{label}</p>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </div>
      <p
        className="mt-2 truncate font-mono text-lg font-semibold tracking-tight text-foreground"
        title={value}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-sm leading-6 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function screenSummary(id: string, artifact: FabricLaneArtifact): string {
  switch (id) {
    case "layers":
      return `${artifact.layers.length} layers, ${artifact.effectiveSections.length} effective sections`;
    case "manifests":
      return `${artifact.manifests.length} definitions`;
    case "lenses":
      return `${Object.keys(artifact.lenses).length} lenses`;
    case "variables":
      return `${artifact.deploymentVarNames.length} generated variable names`;
    case "checks": {
      const status = checksStatus(artifact);
      return status === "not-evaluated"
        ? "Equivalence not evaluated for this lane"
        : status === "passing"
          ? "Equivalence and capability parity passing"
          : "At least one check needs attention";
    }
    case "provenance":
      return `Compiler ${artifact.provenance.compilerVersion}`;
    default:
      return "";
  }
}

export function FabricOverview({ artifact, lane }: { artifact: FabricLaneArtifact; lane: string }) {
  const destinations = FABRIC_SCREENS.filter((screen) => screen.id !== "overview");

  return (
    <div className="flex flex-col gap-4">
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
          hint="Combined bootstrap and discovery identity"
          icon={GitBranch}
        />
        <Stat
          label="Definitions"
          value={String(artifact.manifests.length)}
          hint={`${artifact.effectiveSections.length} effective sections`}
          icon={ShieldCheck}
        />
      </div>

      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {destinations.map((screen) => (
          <li key={screen.id}>
            <Link
              href={fabricHref(screen.path, lane)}
              className="flex h-full items-start gap-3 rounded-lg border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/30 hover:bg-accent"
            >
              <span className="min-w-0 flex-1">
                <span className={consoleRecordTitleClass}>{screen.label}</span>
                <span className="mt-0.5 block font-mono text-sm leading-6 text-foreground/80">
                  {screenSummary(screen.id, artifact)}
                </span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  {screen.description}
                </span>
              </span>
              <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <Panel
        title="Changing configuration"
        description="Definitions are declarative and versioned in Git. Nothing on this surface edits them."
      >
        <ol className="flex flex-col gap-1.5 text-sm leading-6 text-muted-foreground">
          <li>
            <span className="font-mono text-foreground">1.</span> Edit the manifest under{" "}
            <code className="font-mono text-foreground">config/</code> and open a pull request.
          </li>
          <li>
            <span className="font-mono text-foreground">2.</span> Run{" "}
            <code className="font-mono text-foreground">pnpm fabric:check</code> to validate,
            compile, and prove equivalence.
          </li>
          <li>
            <span className="font-mono text-foreground">3.</span> Merge through the release lane;
            the Gateway boots the new bundle and these screens show the new hashes.
          </li>
        </ol>
      </Panel>
    </div>
  );
}
