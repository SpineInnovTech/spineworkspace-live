import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export default async function ApiKeysPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/developers/keys"
      description="Issue scoped server credentials, review retained status, and revoke access."
    >
      <div className="flex flex-col gap-3">
        <ApiKeysPanel />
      </div>
    </ConsolePage>
  );
}
