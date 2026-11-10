import { PageHeader } from "@spineworkspace/design-system";
import { ApiKeysPanel } from "@/components/settings/api-keys-panel";

export const metadata = {
  title: "API Keys — SpineWorkspace Platform",
  description: "API key availability and supported frontend authentication.",
};

export default function ApiKeysPage() {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Administration"
        title="API Keys"
        description="Use verified user sessions while API key management is unavailable."
      />
      <div className="mx-auto w-full max-w-4xl px-4 lg:px-6">
        <ApiKeysPanel />
      </div>
    </div>
  );
}
