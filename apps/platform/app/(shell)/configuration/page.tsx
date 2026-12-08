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
      title="Configuration Manager"
      description="Manage environment drafts and promotions under Plan Freeze and approval controls."
    >
      <div data-uxpilot-frame="PLT-CFG-001">
        <ConfigurationBoard
          key={JSON.stringify([userId, tenantId, workspaceId])}
          scope={{ userId, tenantId, workspaceId, permissions }}
        />
      </div>
    </ConsolePage>
  );
}
