import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { ConsolePage } from "@/components/console/module-page";

export default function ApiKeysPage() {
  return (
    <ConsolePage
      route="/developers/keys"
      description="Issue scoped server credentials, review retained status, and revoke access."
    >
      <div className="flex max-w-4xl flex-col gap-3">
        <ApiKeysPanel />
      </div>
    </ConsolePage>
  );
}
