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
  searchParams: Promise<{ run?: string; workId?: string; grantId?: string; connection?: string }>;
}) {
  const [viewer, { run, workId, grantId, connection }] = await Promise.all([getViewer(), searchParams]);
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  const initialSource = typeof connection === "string" && /^[a-z0-9_-]{1,256}$/i.test(connection) ? connection : "";
  return (
    <ConsolePage
      route="/integrate/activate"
      title="Activation Manager"
      description="Track and resume provider activation from authorization to live Spine sync."
      actions={
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/readiness">Workspace readiness</Link>
        </Button>
      }
    >
      <div data-uxpilot-frame="PLT-ACT-001" className="space-y-6">
        <RuntimeActivation
          key={JSON.stringify([scope, initialSource])}
          scope={scope}
          workspaceId={viewer.workspaceId}
          runId={typeof run === "string" ? run : undefined}
          canManage={viewer.profile === "admin"}
          initialSource={initialSource}
        />
        <PersonalActivation
          key={`personal:${scope}`}
          scope={scope}
          initialWorkId={typeof workId === "string" ? workId : undefined}
          initialGrantId={typeof grantId === "string" ? grantId : undefined}
        />
      </div>
    </ConsolePage>
  );
}
