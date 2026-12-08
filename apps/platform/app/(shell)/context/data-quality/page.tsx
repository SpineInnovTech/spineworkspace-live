import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { DataQualityPanel } from "@/components/console/data-quality-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Data Quality — SpineWorkspace Platform",
};

/**
 * Data Quality: canonical counts computed by the Pipeline from intake receipts and admitted
 * entities for this workspace. No count is estimated; absence is a refusal.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/context/data-quality"
      title="Data Quality"
      description="Canonical intake and admission counts for this workspace, computed by the Pipeline."
      binding="bound"
    >
      <DataQualityPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
