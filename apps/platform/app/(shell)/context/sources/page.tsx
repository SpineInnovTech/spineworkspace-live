import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Context Sources — SpineWorkspace Platform",
};

export default function ContextSourcesPage() {
  return (
    <BoardSurfaceView
      surfaceId="context/sources"
      title="Context Sources"
      description="Source systems contributing to business context."
      drilldowns={[
        { href: "/context", label: "Business context" },
        { href: "/context/mappings", label: "Mappings" },
      ]}
    />
  );
}
