import { PageHeader } from "@spineworkspace/design-system";
import { SharedConnectionsPanel } from "@/components/settings/shared-connections-panel";

export const metadata = {
  title: "Integration Manager — SpineWorkspace Platform",
  description: "One shared grant per provider, reused by every SpineWorkspace surface.",
};

export default function IntegrationManagerPage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Activate"
        title="Integration Manager"
        description="Authorize a provider once and reuse the same workspace grant across Platform, web, and agents."
      />
      <div className="mx-auto w-full max-w-4xl px-4 lg:px-6">
        <SharedConnectionsPanel />
      </div>
    </div>
  );
}
