import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConnectionDetail } from "@/components/board/connection-detail";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Connection — SpineWorkspace Platform" };

export default async function ConnectionPage({ params }: { params: Promise<{ id: string }> }) {
  const [viewer, { id }] = await Promise.all([getViewer(), params]);
  if (!viewer) return <SessionRecovery />;

  const scope = JSON.stringify([viewer.environment, viewer.tenantId, viewer.workspaceId, viewer.userId, viewer.profile]);
  return <ConnectionDetail connectionId={id} scope={scope} canInspectSync={viewer.profile === "admin"} />;
}
