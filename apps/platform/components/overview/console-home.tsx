import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { ConsoleCenter } from "@/components/overview/console-center";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

const DESCRIPTION =
  "Workspace metadata, connections, capabilities, business context, decisions, and usage for this workspace.";

/** Operational center for the console home. The sidebar stays the same. */
export async function ConsoleHome() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/"
      title="Overview"
      description={DESCRIPTION}
      actions={
        <Button asChild variant="outline" size="sm">
          <Link href="/integrate">Integrations</Link>
        </Button>
      }
    >
      <ConsoleCenter readiness={<ReadinessClient scope={viewer} />} />
    </ConsolePage>
  );
}
