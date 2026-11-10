import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Health — SpineWorkspace Platform",
};

export default function HealthPage() {
  return (
    <BoardSurfaceView
      surfaceId="health"
      title="Health"
      description="Observed readiness of the layers this workspace depends on."
      drilldowns={[
        { href: "/capabilities", label: "Capabilities" },
        { href: "/usage", label: "Usage" },
      ]}
    />
  );
}
