import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";
import { consoleEmptyClass } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Playground & Evaluations | SpineWorkspace Platform" };

export default async function AgenticPlaygroundPage() {
  if (!(await getViewer())) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/agentic/playground"
      title="Playground & Evaluations"
      description="Compare model responses against the same authorized context and inspect evaluation evidence. Runs are not available here yet."
      binding="contract"
      actions={
        <Button type="button" size="sm" disabled aria-describedby="evaluation-unavailable">
          Run evaluation
        </Button>
      }
    >
      <div data-uxpilot-frame="PLT-AIH-002" className="space-y-4">
        <Banner variant="warning" title="Evaluation runner unavailable">
          <p id="evaluation-unavailable">
            This page is not connected to an authorized context-bundle selector or a governed
            evaluation runner. No prompt, model request, or tool call is sent from here.
          </p>
        </Banner>

        <div className="grid items-start gap-4 xl:grid-cols-2">
          <Panel
            title="Side-by-side runner"
            description="Both runs must use the same versioned context bundle and prompt."
            className="min-w-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
              <h4 className="text-sm font-semibold">Context bundle</h4>
              <PlatformBadge variant="unbound">Unavailable</PlatformBadge>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Context Assembly and Projection must expose selectable bundles through the Gateway,
              with the bundle ID, version, freshness and source references verified for the current
              workspace and actor.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Baseline", "Candidate"].map((label) => (
                <div key={label} className={consoleEmptyClass}>
                  <h4 className="font-semibold text-foreground">{label}</h4>
                  <p>
                    No model or result to display. Requires a sandbox route authorized by the Spine
                    AI Model Control Plane, with tool dispatch disabled.
                  </p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Evaluation suites"
            description="Accuracy, grounding, and policy compliance"
            className="min-w-0"
          >
            <CoreTable className="min-w-[28rem]" tabIndex={0} aria-label="Evaluation suite results">
              <CoreTableHeader>
                <CoreTableRow>
                  {["Task class", "Accuracy", "Grounding", "Policy", "Verdict"].map((label) => (
                    <CoreTableHead key={label} scope="col">
                      {label}
                    </CoreTableHead>
                  ))}
                </CoreTableRow>
              </CoreTableHeader>
              <CoreTableBody>
                <CoreTableRow>
                  <CoreTableCell colSpan={5}>
                    Suite results unavailable. No scores or verdicts have been loaded.
                  </CoreTableCell>
                </CoreTableRow>
              </CoreTableBody>
            </CoreTable>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Requires a Gateway read for workspace-scoped suite versions, run IDs, rubric scores
              and evidence references from the evaluation owner. Developer API checks do not provide
              model evaluation evidence.
            </p>
          </Panel>
        </div>

        <Panel title="Prompt & tool traces" description="Trace evidence is unavailable.">
          <p className="text-sm leading-6 text-muted-foreground">
            Requires a Gateway read that matches the trace to the authorized evaluation run and its
            prompt, context and model versions. It must redact sensitive values and report whether
            tools were blocked. Read access does not grant execution authority.
          </p>
        </Panel>
      </div>
    </ConsolePage>
  );
}
