import { StageRail, type RailStage } from "@spineworkspace/design-system";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

const STAGES: RailStage[] = [
  "Extract",
  "Classify",
  "Filter",
  "Refine",
  "Normalize",
  "Validate",
  "Reconcile",
  "Publish",
].map((label) => ({ id: label.toLowerCase(), label, state: "unbound" as const }));

/**
 * Pipelines — Rail archetype. The stages are illustrative labels; health,
 * freshness and failures bind to the established pipeline contracts once an
 * owner names them. Reconciliation visibility lives at /pipelines/reconciliation.
 */
export default function PipelinesPage() {
  return (
    <ConsolePage route="/pipelines" description="Event-driven. Health, checkpoints, freshness, failures — not a flow builder.">
      <div className="flex flex-col gap-4">
        <StageRail stages={STAGES} />
        <ModuleUnbound route="/pipelines" />
      </div>
    </ConsolePage>
  );
}
