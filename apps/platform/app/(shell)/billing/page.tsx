import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = {
  title: "Billing — SpineWorkspace Platform",
};

export default async function BillingPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/billing"
      title="Billing"
      description="Plan and subscription as reported by the billing service."
    >
      <BoardSurfaceView
        framed
        surfaceId="billing"
        title="Billing"
        description="Plan and subscription as reported by the billing service."
        drilldowns={[
          { href: "/usage", label: "Usage" },
          { href: "/developers/keys", label: "Settings" },
        ]}
      />
    </ConsolePage>
  );
}
