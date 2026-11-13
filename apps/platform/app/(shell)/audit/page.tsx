import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Audit — SpineWorkspace Platform",
};

export default function AuditPage() {
  return (
    <BoardSurfaceView
      surfaceId="audit"
      title="Audit"
      description="Append-only record of every Board action in this tenant."
      drilldowns={[
        { href: "/security", label: "Security" },
        { href: "/govern/approvals", label: "Governance" },
      ]}
    />
  );
}
