import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { SchemasPanel } from "@/components/console/configure-panels";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { canonicalSchemaCatalogue } from "@/lib/server/configure-catalogue";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/configure/schemas"
      title="Schemas"
      description="Inspect canonical business objects, fields, and the schema version recorded for this workspace."
      binding="bound"
    >
      <SchemasPanel key={scope} scope={scope} catalogue={canonicalSchemaCatalogue()} />
    </ConsolePage>
  );
}
