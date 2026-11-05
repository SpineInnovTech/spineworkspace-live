import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Usage — SpineWorkspace Platform",
};

export default function UsagePage() {
  return (
    <BoardSurfaceView
      surfaceId="usage"
      title="Usage"
      description="Metered usage reported by the billing service."
      drilldowns={[
        { href: "/billing", label: "Billing" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
