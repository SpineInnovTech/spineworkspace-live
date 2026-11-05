import { PageHeader } from "@spineworkspace/design-system";
import { PlatformEnvironmentPicker } from "@/components/platform/platform-environment-picker";
import { EnvironmentStatusClient } from "@/components/environment/environment-status-client";
import { loadPlatformUrlBindingsSnapshot } from "@/lib/server/platform-url-bindings";

export default function EnvironmentPage() {
  const bindings = loadPlatformUrlBindingsSnapshot();

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="Cloudflare environment"
        description="Platform bindings, environment picker source of truth, and worker health."
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 lg:px-6">
        <PlatformEnvironmentPicker
          activeSpineEnv={bindings.activeSpineEnv}
          entries={bindings.environmentPicker}
          resolvedUrls={bindings.resolvedUrls}
        />
        <EnvironmentStatusClient />
      </div>
    </div>
  );
}
