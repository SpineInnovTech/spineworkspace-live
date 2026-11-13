import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Usage — SpineWorkspace Platform",
};

export default function UsagePage() {
  return (
    <ConsolePage
      route="/usage"
      title="Usage"
      description="Metered usage reported by the billing service."
    >
      <BoardSurfaceView
        framed
        surfaceId="usage"
        title="Usage"
        description="Metered usage reported by the billing service."
        drilldowns={[
          { href: "/billing", label: "Billing" },
          { href: "/health", label: "Health" },
        ]}
      />
    </ConsolePage>
  );
}
