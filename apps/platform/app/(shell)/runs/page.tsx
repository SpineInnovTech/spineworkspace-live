import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Runs — SpineWorkspace Platform",
};

export default function RunsPage() {
  return (
    <BoardSurfaceView
      surfaceId="runs"
      title="Runs"
      description="Recent pipeline and automation runs."
      drilldowns={[
        { href: "/pipelines", label: "Pipelines" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
