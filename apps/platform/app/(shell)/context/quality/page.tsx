import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Context Quality — SpineWorkspace Platform",
};

export default function ContextQualityPage() {
  return (
    <BoardSurfaceView
      surfaceId="context/quality"
      title="Context Quality"
      description="Whether the context the runtime holds is current enough to act on."
      drilldowns={[
        { href: "/context", label: "Business context" },
        { href: "/health", label: "Health" },
      ]}
    />
  );
}
