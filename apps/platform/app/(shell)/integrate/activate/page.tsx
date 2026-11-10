import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { RuntimeActivation } from "@/components/activation/runtime-activation";
import { ConsolePage } from "@/components/console/module-page";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function ActivationHubPage({
  searchParams,
}: {
  searchParams: Promise<{ run?: string }>;
}) {
  const [viewer, { run }] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/integrate/activate"
      description="Start or resume a workspace activation run and inspect the evidence from each step."
      actions={<Link href="/readiness" className="text-sm font-medium text-primary hover:underline">Workspace readiness</Link>}
    >
      <RuntimeActivation key={scope} scope={scope} workspaceId={viewer.workspaceId} runId={typeof run === "string" ? run : undefined} canManage={viewer.profile === "admin"} />
    </ConsolePage>
  );
}
