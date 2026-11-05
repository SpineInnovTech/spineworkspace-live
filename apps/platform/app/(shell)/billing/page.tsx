import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Billing — SpineWorkspace Platform",
};

export default function BillingPage() {
  return (
    <BoardSurfaceView
      surfaceId="billing"
      title="Billing"
      description="Plan and subscription as reported by the billing service."
      drilldowns={[
        { href: "/usage", label: "Usage" },
        { href: "/settings", label: "Settings" },
      ]}
    />
  );
}
