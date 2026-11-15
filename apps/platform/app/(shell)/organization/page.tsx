import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Organization — SpineWorkspace Platform",
};

export default function OrganizationPage() {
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
