import { BoardSurfaceView } from "@/components/board/board-surface-view";

export const metadata = {
  title: "Settings — SpineWorkspace Platform",
};

export default function SettingsPage() {
  return (
    <BoardSurfaceView
      surfaceId="settings"
      title="Settings"
      description="Shared workspace settings and the configuration version that carries them."
      drilldowns={[
        { href: "/configuration", label: "Configuration" },
        { href: "/developer", label: "Developer" },
      ]}
    />
  );
}
