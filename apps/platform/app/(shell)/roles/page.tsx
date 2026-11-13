import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Roles & Permissions — SpineWorkspace Platform",
};

export default function RolesPage() {
  return (
    <ConsolePage
      route="/roles"
      title="Roles & Permissions"
      description="The role-to-permission policy the Board enforces on the server."
    >
      <BoardSurfaceView
        framed
        surfaceId="roles"
        title="Roles & Permissions"
        description="The role-to-permission policy the Board enforces on the server."
        drilldowns={[
          { href: "/admin/members", label: "Members" },
          { href: "/security", label: "Security" },
        ]}
      />
    </ConsolePage>
  );
}
