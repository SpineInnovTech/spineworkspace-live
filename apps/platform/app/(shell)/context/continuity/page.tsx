import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ContinuityConsole } from "@/components/continuity/continuity-console";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export const metadata = { title: "Continuity & Checkpoints | SpineWorkspace Platform" };
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/context/continuity"
      title="Continuity & Checkpoints"
      description="Inspect persisted workspace runs, verification evidence, and checkpoints. A recorded stage is not permission to execute or resume work."
    >
      <div data-uxpilot-candidate="gkyc9ddkNZy6pbQ3sdUT" className="space-y-4">
        <ContinuityConsole mode="continuity" />
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/context">Back to Living Context &amp; Memory</Link>
        </Button>
      </div>
    </ConsolePage>
  );
}
