import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { CapabilityPanel } from "@/components/console/capability-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/capabilities"
      title="Capability Manager"
      description="Explore activated business capabilities and inspect how each reaches its provider."
      binding="bound"
    >
      <CapabilityPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
