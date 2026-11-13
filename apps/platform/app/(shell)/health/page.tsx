import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Health — SpineWorkspace Platform",
};

export default function HealthPage() {
  return (
    <ConsolePage
      route="/health"
      title="Health"
      description="Observed readiness of the layers this workspace depends on."
    >
      <BoardSurfaceView
        framed
        surfaceId="health"
        title="Health"
        description="Observed readiness of the layers this workspace depends on."
        drilldowns={[
          { href: "/capabilities", label: "Capabilities" },
          { href: "/usage", label: "Usage" },
        ]}
      />
    </ConsolePage>
  );
}
