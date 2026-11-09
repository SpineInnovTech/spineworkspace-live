import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = { title: "Connector Marketplace — SpineWorkspace Platform" };

/** The Gateway catalog is the source; no locally invented install counts. */
export default function MarketplacePage() {
  return (
    <BoardSurfaceView
      surfaceId="marketplace"
      title="Connector Marketplace"
      description="Providers reported by the Gateway catalog. Catalog availability is separate from your organization's connection state. Choose a provider in Integration Manager to start authorization."
      drilldowns={[{ href: "/integrate", label: "Integration Manager" }]}
    />
  );
}
