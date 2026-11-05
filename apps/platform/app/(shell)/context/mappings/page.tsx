import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Context Mappings — SpineWorkspace Platform",
};

export default function ContextMappingsPage() {
  return (
    <BoardSurfaceView
      surfaceId="context/mappings"
      title="Context Mappings"
      description="Field mappings from source systems into the Spine schema."
      drilldowns={[
        { href: "/context", label: "Business context" },
        { href: "/context/quality", label: "Context quality" },
      ]}
    />
  );
}
