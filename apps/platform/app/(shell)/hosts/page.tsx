import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Hosts — SpineWorkspace Platform",
};

export default function HostsPage() {
  return (
    <BoardSurfaceView
      surfaceId="hosts"
      title="Hosts"
      description="Host clients that can reach this tenant's connections."
      drilldowns={[
        { href: "/integrate?view=connections", label: "Connections" },
        { href: "/marketplace", label: "Marketplace" },
      ]}
    />
  );
}
