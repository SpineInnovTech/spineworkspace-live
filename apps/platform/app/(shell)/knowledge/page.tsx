import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Knowledge — SpineWorkspace Platform",
};

export default function KnowledgePage() {
  return (
    <BoardSurfaceView
      surfaceId="knowledge"
      title="Knowledge"
      description="Knowledge records published to this tenant."
      drilldowns={[
        { href: "/memory", label: "Memory" },
        { href: "/context", label: "Business context" },
      ]}
    />
  );
}
