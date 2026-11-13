import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Developer — SpineWorkspace Platform",
};

export default function DeveloperPage() {
  return (
    <ConsolePage
      route="/developer"
      title="Developer"
      description="Programmatic access and the ingress this deployment is bound to."
    >
      <BoardSurfaceView
        framed
        surfaceId="developer"
        title="Developer"
        description="Programmatic access and the ingress this deployment is bound to."
        drilldowns={[
          { href: "/developers/keys", label: "Settings" },
          { href: "/health", label: "Health" },
        ]}
      />
    </ConsolePage>
  );
}
