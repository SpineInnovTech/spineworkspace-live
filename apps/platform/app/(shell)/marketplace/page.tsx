import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Marketplace — SpineWorkspace Platform",
};

export default function MarketplacePage() {
  return (
    <BoardSurfaceView
      surfaceId="marketplace"
      title="Marketplace"
      description="Connectors available to install for this tenant."
      drilldowns={[
        { href: "/connections", label: "Connections" },
        { href: "/extensions", label: "Extensions" },
      ]}
    />
  );
}
