import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Pipelines — SpineWorkspace Platform",
};

export default function PipelinesPage() {
  return (
    <BoardSurfaceView
      surfaceId="pipelines"
      title="Pipelines"
      description="Data pipelines and their last known state."
      drilldowns={[
        { href: "/runs", label: "Runs" },
        { href: "/automations", label: "Automations" },
      ]}
    />
  );
}
