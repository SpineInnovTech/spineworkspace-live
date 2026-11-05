import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Capabilities — SpineWorkspace Platform",
};

export default function CapabilitiesPage() {
  return (
    <BoardSurfaceView
      surfaceId="capabilities"
      title="Capabilities"
      description="Runtime layers probed with a real round trip just now."
      drilldowns={[
        { href: "/health", label: "Health" },
        { href: "/extensions", label: "Extensions" },
      ]}
    />
  );
}
