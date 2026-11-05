import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Memory — SpineWorkspace Platform",
};

export default function MemoryPage() {
  return (
    <BoardSurfaceView
      surfaceId="memory"
      title="Memory"
      description="Published memory promotions and continuity state."
      drilldowns={[
        { href: "/knowledge", label: "Knowledge" },
        { href: "/adaptation", label: "Adaptation" },
      ]}
    />
  );
}
