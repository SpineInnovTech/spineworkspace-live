import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { ConsolePage } from "@/components/console/module-page";

export default function ApiKeysPage() {
  return (
    <ConsolePage
      route="/developers/keys"
      binding="unsupported"
      description="Use verified user sessions while API key management is unavailable."
    >
      <div className="flex max-w-4xl flex-col gap-3">
        <ApiKeysPanel />
      </div>
    </ConsolePage>
  );
}
