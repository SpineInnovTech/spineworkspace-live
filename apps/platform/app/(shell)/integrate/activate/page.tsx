import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { RuntimeActivation } from "@/components/activation/runtime-activation";
import { PersonalActivation } from "@/components/activation/personal-activation";
import { ConsolePage } from "@/components/console/module-page";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function ActivationHubPage({
  searchParams,
}: {
  searchParams: Promise<{ run?: string; workId?: string; grantId?: string }>;
}) {
  const [viewer, { run, workId, grantId }] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/integrate/activate"
      description="Start or resume a workspace activation run and inspect the evidence from each step."
      actions={
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/readiness">Workspace readiness</Link>
        </Button>
      }
    >
      <RuntimeActivation
        key={scope}
        scope={scope}
        workspaceId={viewer.workspaceId}
        runId={typeof run === "string" ? run : undefined}
        canManage={viewer.profile === "admin"}
      />
      <PersonalActivation
        key={`personal:${scope}`}
        scope={scope}
        initialWorkId={typeof workId === "string" ? workId : undefined}
        initialGrantId={typeof grantId === "string" ? grantId : undefined}
      />
    </ConsolePage>
  );
}
