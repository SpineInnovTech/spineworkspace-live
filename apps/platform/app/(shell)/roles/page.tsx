import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Roles & Permissions — SpineWorkspace Platform",
};

export default function RolesPage() {
  return (
    <BoardSurfaceView
      surfaceId="roles"
      title="Roles & Permissions"
      description="The role-to-permission policy the Board enforces on the server."
      drilldowns={[
        { href: "/admin/members", label: "Members" },
        { href: "/security", label: "Security" },
      ]}
    />
  );
}
