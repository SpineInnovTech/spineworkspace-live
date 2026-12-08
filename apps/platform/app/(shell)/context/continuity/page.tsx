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
    <ConsolePage route="/context/continuity" title="Continuity & Checkpoints">
      <ContinuityConsole mode="continuity" />
    </ConsolePage>
  );
}
