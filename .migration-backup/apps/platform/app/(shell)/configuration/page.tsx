import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConfigurationBoard } from "@/components/board/configuration-board";
import { ConsolePage } from "@/components/console/module-page";
import { permissionsForRole, roleForProfile } from "@/lib/server/board/policy";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Configuration — SpineWorkspace Platform",
};

export default async function ConfigurationPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const { userId, tenantId, workspaceId, profile } = viewer;
  const permissions = permissionsForRole(roleForProfile(profile));
  return (
    <ConsolePage
      route="/configuration"
      description="Draft and compare saved workspace documents, review validation, and inspect runtime readback."
    >
      <ConfigurationBoard
        key={JSON.stringify([userId, tenantId, workspaceId])}
        scope={{ userId, tenantId, workspaceId, permissions }}
      />
    </ConsolePage>
  );
}
