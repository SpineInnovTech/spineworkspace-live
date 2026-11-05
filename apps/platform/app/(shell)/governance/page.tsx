import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Governance — SpineWorkspace Platform",
};

export default function GovernancePage() {
  return (
    <BoardSurfaceView
      surfaceId="governance"
      title="Governance"
      description="Decisions awaiting a human, and the policy they are bound to."
      drilldowns={[
        { href: "/audit", label: "Audit trail" },
        { href: "/security", label: "Security" },
      ]}
    />
  );
}
