import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Configure — SpineWorkspace Platform",
};

export default async function ConfigureEnvironmentPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const bindings = viewer.platformOwner ? loadPlatformUrlBindingsSnapshot() : null;

  return (
    <ConsolePage
      route="/configure"
      title="Configuration Manager"
      description="Review workspace drafts, runtime activation runs, and the compiled deployment artifact."
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          <Panel
            title="Workspace configuration"
            description="Create and validate versioned workspace documents. Review the applied version and its latest recorded runtime readback."
          >
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/configuration">Open workspace versions →</Link>
            </Button>
          </Panel>
          <Panel
            title="Runtime activation"
            description="Configure supported runtime settings through a workspace activation run. Review the run checkpoints and independent verification in the Activation Hub."
          >
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/integrate/activate">Open Activation Hub →</Link>
            </Button>
          </Panel>
          <Panel
            title="Compiled Configuration Fabric"
            description="Inspect the compiled artifact bundled for the current deployment lane. The release owner manages the source definitions in Git."
          >
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/configure/versions">Open compiled version →</Link>
            </Button>
          </Panel>
        </div>
        {bindings ? (
          <Panel
            title="Deployment bindings"
            description="Resolved service bindings for the current Platform deployment."
          >
            <PlatformEnvironmentPicker
              activeSpineEnv={bindings.activeSpineEnv}
              entries={bindings.environmentPicker}
              resolvedUrls={bindings.resolvedUrls}
            />
          </Panel>
        ) : null}
        <Banner variant="info" title="Workspace topology and service health">
          A tenant-scoped topology and health projection is still needed for this view.
        </Banner>
      </div>
    </ConsolePage>
  );
}
