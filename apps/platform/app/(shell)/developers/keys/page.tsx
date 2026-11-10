import { SourceStamp } from "@spineworkspace/design-system";
import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { ConsolePage } from "@/components/console/module-page";

/**
 * API Keys — issue, rotate, revoke. Secrets are shown once, on issue, then
 * masked forever. Backed by lib/server/api-keys.ts through /api/v1/keys.
 */
export default function ApiKeysPage() {
  return (
    <ConsolePage route="/developers/keys" description="Secrets are shown once, on issue, then masked.">
      <div className="flex max-w-4xl flex-col gap-3">
        <ApiKeysPanel />
        <SourceStamp
          source={{
            name: "platform /api/v1/keys",
            contract: "lib/server/api-keys · tenant-scoped",
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
