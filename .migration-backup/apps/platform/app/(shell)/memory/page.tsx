import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { WORKSPACE_APP_ORIGIN } from "@/lib/runtime-url-bindings";

export const metadata = {
  title: "Memory — SpineWorkspace Platform",
};

export default function MemoryPage() {
  return (
    <ConsolePage
      route="/memory"
      title="Memory"
      description="Published memory promotions and continuity state."
    >
      <BoardSurfaceView
        framed
        surfaceId="memory"
        title="Memory"
        description="Published memory promotions and continuity state."
        drilldowns={[
          { href: `${WORKSPACE_APP_ORIGIN}/workspace/approvals`, label: "Promotion queue (Workbench)" },
          { href: "/context/knowledge", label: "Knowledge" },
          { href: "/context/continuity", label: "Continuity checkpoints" },
          { href: "/adaptation", label: "Adaptation" },
        ]}
      />
    </ConsolePage>
  );
}
