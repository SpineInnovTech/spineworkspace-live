import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Activation — SpineWorkspace Platform",
};

export default function ActivationPage() {
  return (
    <BoardSurfaceView
      surfaceId="activation"
      title="Activation"
      description="Activation stages reported by the activation service."
      drilldowns={[
        { href: "/connections", label: "Connections" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
