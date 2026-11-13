import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Extensions — SpineWorkspace Platform",
};

export default function ExtensionsPage() {
  return (
    <BoardSurfaceView
      surfaceId="extensions"
      title="Extensions"
      description="Connector catalog entries available to this tenant."
      drilldowns={[
        { href: "/marketplace", label: "Marketplace" },
        { href: "/integrate?view=connections", label: "Connections" },
      ]}
    />
  );
}
