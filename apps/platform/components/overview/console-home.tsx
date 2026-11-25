import { PlatformHomeScreen } from "@/components/platform-home/platform-home-screen";
import { displayNameFromUserId, roleLabelFromViewer } from "@/components/platform-home/platform-home-greeting";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

/** S026 Platform Home — overview route. Existing shell navigation is unchanged. */
export async function ConsoleHome() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const tenantLabel =
    viewer.tenantId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Your workspace";

  return (
    <PlatformHomeScreen
      tenantLabel={tenantLabel}
      environment={viewer.environment}
      userLabel={displayNameFromUserId(viewer.userId)}
      roleLabel={roleLabelFromViewer(viewer)}
      showLiveOverview
    />
  );
}
