import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Badge } from "@spineworkspace/design-system";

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
      <span className="text-xs text-muted-foreground">Lane</span>
      {availableLanes.map((option) => (
        <Link
          key={option}
          href={fabricHref(path, option)}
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
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center"
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-warning">
        <AlertTriangle className="size-5" aria-hidden />
      </div>
      <p className="text-sm font-medium text-foreground">No compiled configuration to show</p>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{notice}</p>
      {availableLanes.length > 0 ? (
        <div className="flex items-center gap-1.5" role="group" aria-label="Compiled lanes">
          <span className="text-xs text-muted-foreground">View compiled lane</span>
          {availableLanes.map((option) => (
            <Link
              key={option}
              href={fabricHref(path, option)}
              className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-xs text-foreground hover:bg-muted"
            >
              {option}
            </Link>
          ))}
        </div>
      ) : null}
      <code className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground">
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
  return (
    <Badge
      variant={status === "not-evaluated" ? "outline" : status === "passing" ? "success" : "warning"}
      className="text-[10px]"
    >
      {status === "not-evaluated"
        ? "Equivalence not evaluated for this lane"
        : status === "passing"
          ? "Checks passing"
          : "Checks need attention"}
    </Badge>
  );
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
