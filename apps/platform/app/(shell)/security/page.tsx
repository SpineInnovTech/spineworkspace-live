import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Security — SpineWorkspace Platform",
};

export default function SecurityPage() {
  return (
    <BoardSurfaceView
      surfaceId="security"
      title="Security"
      description="Session provenance, enforced policy version and recent denied actions."
      drilldowns={[
        { href: "/audit", label: "Audit trail" },
        { href: "/roles", label: "Roles" },
      ]}
    />
  );
}
