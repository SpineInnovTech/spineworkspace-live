import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { MappingsPanel } from "@/components/console/configure-panels";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { providerClassifications } from "@/lib/server/configure-catalogue";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/configure/mappings"
      title="Mappings"
      description="Inspect registered provider objects and the classifications used by the mapping plane."
      binding="bound"
    >
      <MappingsPanel key={scope} rows={providerClassifications()} />
    </ConsolePage>
  );
}
