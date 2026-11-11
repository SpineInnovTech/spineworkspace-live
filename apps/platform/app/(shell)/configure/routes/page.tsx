import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { RoutesPanel } from "@/components/console/configure-panels";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/configure/routes"
      title="Routes"
      description="Inspect published API routes, access requirements, response contracts, and independent readback paths."
      binding="bound"
    >
      <RoutesPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
