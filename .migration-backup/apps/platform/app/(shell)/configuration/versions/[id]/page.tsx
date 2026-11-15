import { SessionRecovery } from "@/components/shell/session-recovery";
import { VersionDetail } from "@/components/board/version-detail";
import { permissionsForRole, roleForProfile } from "@/lib/server/board/policy";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Configuration version — SpineWorkspace Platform",
};

export default async function ConfigurationVersionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, viewer] = await Promise.all([params, getViewer()]);
  if (!viewer) return <SessionRecovery />;

  const { userId, tenantId, workspaceId, profile } = viewer;
  const permissions = permissionsForRole(roleForProfile(profile));
  return (
    <VersionDetail
      key={JSON.stringify([userId, tenantId, workspaceId, id])}
      versionId={id}
      scope={{ userId, tenantId, workspaceId, permissions }}
    />
  );
}
