import Link from "next/link";
import { Banner, Panel } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";
import { getViewer } from "@/lib/server/viewer";

export default async function ConfigureEnvironmentPage() {
  const viewer = await getViewer();
  if (!viewer) return null;

  const bindings = viewer.platformOwner ? loadPlatformUrlBindingsSnapshot() : null;

  return (
    <ConsolePage route="/configure" title="Configuration Manager" description="Review workspace drafts, the compiled deployment artifact, and configuration readback.">
      <div className="flex flex-col gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Panel title="Workspace configuration" description="Create and validate versioned workspace documents. Review the applied version and its latest recorded runtime readback.">
            <Link href="/configuration" className="text-sm font-medium text-primary hover:underline">Open workspace versions →</Link>
          </Panel>
          <Panel title="Compiled Configuration Fabric" description="Inspect the compiled artifact bundled for the current deployment lane. The release owner manages the source definitions in Git.">
            <Link href="/configure/versions" className="text-sm font-medium text-primary hover:underline">Open compiled version →</Link>
          </Panel>
        </div>
        {bindings ? (
          <Panel title="Deployment bindings" description="Resolved service bindings for the current Platform deployment.">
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
