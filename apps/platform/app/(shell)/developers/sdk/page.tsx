import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { SdkVersionsPanel } from "@/components/console/sdk-versions-panel";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "SDK Manager — SpineWorkspace Platform",
};

/**
 * SDK Manager: published versions of the public SDK read from the npm registry.
 * Publishing is a release operation; this view never publishes or assumes a version.
 */
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/developers/sdk"
      title="SDK Manager"
      description="Published versions of the public SpineWorkspace SDK, as the npm registry reports them."
      binding="contract"
    >
      <SdkVersionsPanel key={scope} scope={scope} />
    </ConsolePage>
  );
}
