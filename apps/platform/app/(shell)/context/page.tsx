import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Business Context — SpineWorkspace Platform",
};

export default function ContextPage() {
  return (
    <BoardSurfaceView
      surfaceId="context"
      title="Business Context"
      description="Freshness of the business context the runtime last hydrated."
      drilldowns={[
        { href: "/context/quality", label: "Context quality" },
        { href: "/context/sources", label: "Sources" },
      ]}
    />
  );
}
