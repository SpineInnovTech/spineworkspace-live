import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Automations — SpineWorkspace Platform",
};

export default function AutomationsPage() {
  return (
    <BoardSurfaceView
      surfaceId="automations"
      title="Automations"
      description="Workflows and triggers registered for this tenant."
      drilldowns={[
        { href: "/pipelines", label: "Pipelines" },
        { href: "/pipelines/runs", label: "Runs" },
      ]}
    />
  );
}
