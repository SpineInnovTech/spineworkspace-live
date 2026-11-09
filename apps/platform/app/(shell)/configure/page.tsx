import Link from "next/link";
import { Banner, Panel, SourceStamp } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { EnvironmentStatusClient } from "@/components/environment/environment-status-client";
import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";

/**
 * Configuration Manager: workspace drafts, compiled deployment configuration,
 * and runtime observations are separate authorities with explicit links.
 */
export default function ConfigureEnvironmentPage() {
  const bindings = loadPlatformUrlBindingsSnapshot();

  return (
    <ConsolePage route="/configure" title="Configuration Manager" description="Review workspace drafts, compiled configuration, and the deployment environment in one place.">
      <div className="flex flex-col gap-4">
        <Banner variant="info" title="Three states, three sources">
          Workspace drafts express intended settings. Configuration Fabric shows the compiled deployment artifact. Runtime health shows what is observed now. A draft is not active until the runtime applies and confirms it.
        </Banner>
        <div className="grid gap-3 md:grid-cols-2">
          <Panel title="Workspace configuration drafts" description="Create and validate versioned customer workspace settings. Activation requires confirmation from the runtime owner.">
            <Link href="/configuration" className="text-sm font-medium text-primary hover:underline">Open workspace versions →</Link>
          </Panel>
          <Panel title="Compiled Configuration Fabric" description="Inspect versioned manifests, effective sections, provenance, and equivalence checks for this deployment lane. Changes are reviewed in Git.">
            <Link href="/platform/configuration-fabric" className="text-sm font-medium text-primary hover:underline">Inspect compiled artifact →</Link>
          </Panel>
        </div>
        <Panel title="Deployment environment" description="Resolved service bindings and observed worker health for this deployment. These are not customer workspace settings.">
          <div className="space-y-4">
        <PlatformEnvironmentPicker
          activeSpineEnv={bindings.activeSpineEnv}
          entries={bindings.environmentPicker}
          resolvedUrls={bindings.resolvedUrls}
        />
        <EnvironmentStatusClient />
        <SourceStamp
          source={{
            name: "lib/server/platform-url-bindings · snapshot",
            contract: "resolved from process.env at render",
            verifiedAt: new Date().toISOString(),
          }}
        />
          </div>
        </Panel>
      </div>
    </ConsolePage>
  );
}
