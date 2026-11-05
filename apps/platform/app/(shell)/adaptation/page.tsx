import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Adaptation — SpineWorkspace Platform",
};

export default function AdaptationPage() {
  return (
    <BoardSurfaceView
      surfaceId="adaptation"
      title="Adaptation"
      description="Continuity and adaptation state reported by the runtime."
      drilldowns={[
        { href: "/memory", label: "Memory" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
