import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Security — SpineWorkspace Platform",
};

export default function SecurityPage() {
  return (
    <ConsolePage
      route="/security"
      title="Security"
      description="Session provenance, enforced policy version and recent denied actions."
    >
      <BoardSurfaceView
        framed
        surfaceId="security"
        title="Security"
        description="Session provenance, enforced policy version and recent denied actions."
        drilldowns={[
          { href: "/audit", label: "Audit trail" },
          { href: "/roles", label: "Roles" },
        ]}
      />
    </ConsolePage>
  );
}
