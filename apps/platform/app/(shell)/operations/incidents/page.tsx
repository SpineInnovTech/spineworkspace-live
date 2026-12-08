import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Incidents — SpineWorkspace Platform",
};

/**
 * Incidents: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/operations/incidents"
      title="Incidents & Change Management"
      description="Severity, affected estate and last observation; correlation aligns incidents with changes without claiming cause."
      linkCurrent
    >
      <div data-uxpilot-frame="OPS-INC-001">
        <ModuleUnbound route="/operations/incidents" />
      </div>
    </ConsolePage>
  );
}
