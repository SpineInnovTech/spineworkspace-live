import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Developer — SpineWorkspace Platform",
};

export default function DeveloperPage() {
  return (
    <BoardSurfaceView
      surfaceId="developer"
      title="Developer"
      description="Programmatic access and the ingress this deployment is bound to."
      drilldowns={[
        { href: "/settings", label: "Settings" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
