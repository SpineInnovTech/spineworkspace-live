import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Adaptation — SpineWorkspace Platform",
};

export default function AdaptationPage() {
  return (
    <ConsolePage
      route="/adaptation"
      title="Adaptation"
      description="Continuity and adaptation state reported by the runtime."
    >
      <BoardSurfaceView
        framed
        surfaceId="adaptation"
        title="Adaptation"
        description="Continuity and adaptation state reported by the runtime."
        drilldowns={[
          { href: "/memory", label: "Memory" },
          { href: "/health", label: "Health" },
        ]}
      />
    </ConsolePage>
  );
}
