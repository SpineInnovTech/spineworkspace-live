import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Automations — SpineWorkspace Platform",
};

export default function AutomationsPage() {
  return (
    <ConsolePage
      route="/automations"
      title="Automations"
      description="Workflows and triggers registered for this tenant."
    >
      <BoardSurfaceView
        framed
        surfaceId="automations"
        title="Automations"
        description="Workflows and triggers registered for this tenant."
        drilldowns={[
          { href: "/pipelines", label: "Pipelines" },
          { href: "/pipelines/runs", label: "Runs" },
        ]}
      />
    </ConsolePage>
  );
}
