import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Connections — SpineWorkspace Platform",
};

export default function ConnectionsPage() {
  return (
    <BoardSurfaceView
      surfaceId="connections"
      title="Connections"
      description="Managed connections for this tenant, as reported by the connector marketplace."
      drilldowns={[
        { href: "/marketplace", label: "Marketplace" },
        { href: "/hosts", label: "Hosts" },
        { href: "/activation", label: "Activation" },
      ]}
    />
  );
}
