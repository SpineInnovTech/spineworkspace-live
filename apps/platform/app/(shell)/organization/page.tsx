import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = {
  title: "Organization — SpineWorkspace Platform",
};

export default async function OrganizationPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/organization"
      title="Organization"
      description="The tenant this session is bound to, its plan and your role in it."
    >
      <BoardSurfaceView
        framed
        surfaceId="organization"
        title="Organization"
        description="The tenant this session is bound to, its plan and your role in it."
        drilldowns={[
          { href: "/workspaces", label: "Workspaces" },
          { href: "/admin/members", label: "Members" },
          { href: "/roles", label: "Roles" },
        ]}
      />
    </ConsolePage>
  );
}
