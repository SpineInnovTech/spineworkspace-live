import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = {
  title: "Usage — SpineWorkspace Platform",
};

export default async function UsagePage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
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
          { href: "/admin/billing", label: "Billing" },
          { href: "/health", label: "Health" },
        ]}
      />
    </ConsolePage>
  );
}
