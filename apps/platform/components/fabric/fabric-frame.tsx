import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Button } from "@spineworkspace/design-system/primitives";
import { consoleRecordTitleClass } from "@/components/console/console-fields";

import type { FabricLaneArtifact, FabricReadModel } from "@/lib/fabric-artifact";
import { fabricHref } from "@/lib/fabric-screens";

function LaneSwitcher({
  path,
  lane,
  availableLanes,
}: {
  path: string;
  lane: string;
  availableLanes: string[];
}) {
  if (availableLanes.length <= 1) return null;

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Compiled lane">
      <span className="text-sm leading-6 text-muted-foreground">Lane</span>
      {availableLanes.map((option) => (
        <Button key={option} asChild variant={option === lane ? "default" : "ghost"} size="sm">
          <Link
            href={fabricHref(path, option)}
            aria-current={option === lane ? "true" : undefined}
            className="font-mono"
          >
            {option}
          </Link>
        </Button>
      ))}
    </div>
  );
}

function Unavailable({
  notice,
  availableLanes,
  path,
}: {
  notice: string;
  availableLanes: string[];
  path: string;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center"
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-warning-muted-foreground">
        <AlertTriangle className="size-5" aria-hidden />
      </div>
      <p className={consoleRecordTitleClass}>No compiled configuration to show</p>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{notice}</p>
      {availableLanes.length > 0 ? (
        <div className="flex items-center gap-1.5" role="group" aria-label="Compiled lanes">
          <span className="text-sm leading-6 text-muted-foreground">View compiled lane</span>
          {availableLanes.map((option) => (
            <Button key={option} asChild variant="outline" size="sm">
              <Link href={fabricHref(path, option)} className="font-mono">
                {option}
              </Link>
            </Button>
          ))}
        </div>
      ) : null}
      <code className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-sm leading-6 text-foreground">
        pnpm fabric:compile
      </code>
    </div>
  );
}

export function checksStatus(artifact: FabricLaneArtifact): "not-evaluated" | "passing" | "attention" {
  if (artifact.equivalence.result === "NOT_EVALUATED") return "not-evaluated";
  const passing =
    artifact.equivalence.result !== "FAIL" && artifact.capabilityParity.result === "PASS";
  return passing ? "passing" : "attention";
}

function ChecksBadge({ artifact }: { artifact: FabricLaneArtifact }) {
  const status = checksStatus(artifact);
  const label =
    status === "not-evaluated"
      ? "Equivalence not evaluated for this lane"
      : status === "passing"
        ? "Checks passing"
        : "Checks need attention";
  const tone =
    status === "not-evaluated"
      ? "border-border text-muted-foreground"
      : status === "passing"
        ? "border-success/40 text-success-muted-foreground"
        : "border-warning/40 text-warning-muted-foreground";
  return <p className={`rounded-md border px-2 py-0.5 text-sm leading-6 ${tone}`}>{label}</p>;
}

export function FabricFrame({
  model,
  path,
  children,
}: {
  model: FabricReadModel;
  path: string;
  children: (artifact: FabricLaneArtifact, lane: string) => ReactNode;
}) {
  if (model.state === "unavailable") {
    return <Unavailable notice={model.notice} availableLanes={model.availableLanes} path={path} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LaneSwitcher path={path} lane={model.lane} availableLanes={model.availableLanes} />
        <ChecksBadge artifact={model.artifact} />
      </div>
      {children(model.artifact, model.lane)}
    </div>
  );
}
