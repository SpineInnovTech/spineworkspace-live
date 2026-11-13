import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Organization — SpineWorkspace Platform",
};

export default function OrganizationPage() {
  return (
    <BoardSurfaceView
      surfaceId="organization"
      title="Organization"
      description="The tenant this session is bound to, its plan and your role in it."
      drilldowns={[
        { href: "/workspaces", label: "Workspaces" },
        { href: "/admin/members", label: "Members" },
        { href: "/roles", label: "Roles" },
      ]}
    />
  );
}
