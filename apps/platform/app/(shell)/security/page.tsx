import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = {
  title: "Security — SpineWorkspace Platform",
};

export default async function SecurityPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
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
          { href: "/govern/audit", label: "Audit trail" },
          { href: "/roles", label: "Roles" },
        ]}
      />
    </ConsolePage>
  );
}
