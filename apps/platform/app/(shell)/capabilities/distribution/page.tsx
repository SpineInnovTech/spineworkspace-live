import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { DistributionPanel } from "@/components/console/distribution-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Distribution Channels — SpineWorkspace Platform",
};

/**
 * Distribution Channels: the AI host distribution packages published by the spine-marketplace
 * catalog. A listing is discovery; host approval, installation and consent are separate.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/capabilities/distribution"
      title="Distribution Channels"
      description="AI host distribution packages from the public spine-marketplace catalog."
      binding="contract"
    >
      <DistributionPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
