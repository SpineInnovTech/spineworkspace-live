import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Members — SpineWorkspace Platform",
};

export default function MembersPage() {
  return (
    <BoardSurfaceView
      surfaceId="members"
      title="Members"
      description="People with access to this tenant."
      drilldowns={[
        { href: "/roles", label: "Roles & permissions" },
        { href: "/security", label: "Security" },
      ]}
    />
  );
}
