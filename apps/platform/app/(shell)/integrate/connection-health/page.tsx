import { BoardSurfaceView } from "@/components/board/board-surface-view";
import { ConsolePage } from "@/components/console/module-page";

export const metadata = {
  title: "Connection Health — SpineWorkspace Platform",
};

/**
 * Connection Health: authorization and per-fact health for every connection, as the connector
 * marketplace reports them. A fact left unknown stays unknown; this view never upgrades it.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/integrate/connection-health"
      title="Connection Health"
      description="Authorization and per-fact health for each connection, as the connector marketplace reports it."
      binding="contract"
    >
      <BoardSurfaceView
        framed
        surfaceId="connections"
        title="Connection Health"
        description="One row per connection: authorization plus the owner-reported connected, executable, ingestible and persistent facts. A connection that is active is not thereby executable."
        drilldowns={[{ href: "/integrate", label: "Integration Manager" }]}
      />
    </ConsolePage>
  );
}
