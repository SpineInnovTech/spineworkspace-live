import { PageHeader } from "@spineworkspace/design-system";
import { ApiKeysPanel } from "@/components/settings/api-keys-panel";

export const metadata = {
  title: "API Keys — SpineWorkspace Platform",
  description: "Scoped server credentials and verified lifecycle status.",
};

export default function ApiKeysPage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="API Keys"
        description="Issue scoped server credentials, review retained status, and revoke access."
      />
      <div className="mx-auto w-full max-w-4xl px-4 lg:px-6">
        <ApiKeysPanel />
      </div>
    </div>
  );
}
