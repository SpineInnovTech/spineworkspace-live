import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = {
  title: "Workspaces — SpineWorkspace Platform",
};

export default async function WorkspacesPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/workspaces"
      title="Workspaces"
      description="Workspace scope resolved for this session and the configuration bound to it."
    >
      <BoardSurfaceView
        framed
        surfaceId="workspaces"
        title="Workspaces"
        description="Workspace scope resolved for this session and the configuration bound to it."
        drilldowns={[
          { href: "/configuration", label: "Configuration" },
          { href: "/organization", label: "Organization" },
        ]}
      />
    </ConsolePage>
  );
}