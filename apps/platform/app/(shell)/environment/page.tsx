import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { EnvironmentStatusClient } from "@/components/environment/environment-status-client";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";

export default function EnvironmentPage() {
  const bindings = loadPlatformUrlBindingsSnapshot();

  return (
    <div className="space-y-6 p-8">
      <div>
        <h1 className="text-3xl font-bold">Cloudflare Environment</h1>
        <p className="text-gray-600">Platform bindings, picker SSOT, and worker health.</p>
      </div>

      <PlatformEnvironmentPicker
        activeSpineEnv={bindings.activeSpineEnv}
        entries={bindings.environmentPicker}
        resolvedUrls={bindings.resolvedUrls}
      />

      <EnvironmentStatusClient />
    </div>
  );
}
