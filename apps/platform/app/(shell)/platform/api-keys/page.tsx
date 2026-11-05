import { PageHeader } from "@spineworkspace/design-system";
import { ApiKeysPanel } from "@/components/settings/api-keys-panel";

export const metadata = {
  title: "API Keys — SpineWorkspace Platform",
  description: "Programmatic access credentials for the gateway, Omni Router, and MCP server.",
};

export default function ApiKeysPage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="API Keys"
        description="Tenant-scoped keys are shown once, stored as hashes, and revoked immediately for every caller."
      />
      <div className="mx-auto w-full max-w-4xl px-4 lg:px-6">
        <ApiKeysPanel />
      </div>
    </div>
  );
}
