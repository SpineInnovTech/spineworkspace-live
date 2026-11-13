import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Knowledge — SpineWorkspace Platform",
};

export default function KnowledgePage() {
  return (
    <ConsolePage
      route="/knowledge"
      title="Knowledge"
      description="Knowledge records published to this tenant."
    >
      <BoardSurfaceView
        framed
        surfaceId="knowledge"
        title="Knowledge"
        description="Knowledge records published to this tenant."
        drilldowns={[
          { href: "/memory", label: "Memory" },
          { href: "/context", label: "Business context" },
        ]}
      />
    </ConsolePage>
  );
}
