import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Audit — SpineWorkspace Platform",
};

export default function AuditPage() {
  return (
    <ConsolePage
      route="/audit"
      title="Audit"
      description="Append-only record of every Board action in this tenant."
    >
      <BoardSurfaceView
        framed
        surfaceId="audit"
        title="Audit"
        description="Append-only record of every Board action in this tenant."
        drilldowns={[
          { href: "/security", label: "Security" },
          { href: "/govern/approvals", label: "Governance" },
        ]}
      />
    </ConsolePage>
  );
}
