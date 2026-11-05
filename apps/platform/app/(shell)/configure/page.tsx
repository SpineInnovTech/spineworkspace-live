import { SourceStamp } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { EnvironmentStatusClient } from "@/components/environment/environment-status-client";
import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";

/**
 * Configuration Fabric — Environment. The structured representation of the
 * runtime this tenant runs against: resolved service URLs, the active Spine
 * environment and worker health as reported by the bindings snapshot.
 */
export default function ConfigureEnvironmentPage() {
  const bindings = loadPlatformUrlBindingsSnapshot();

  return (
    <ConsolePage route="/configure">
      <div className="flex flex-col gap-4">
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
    </ConsolePage>
  );
}
