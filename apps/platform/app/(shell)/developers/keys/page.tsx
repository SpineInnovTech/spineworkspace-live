import { ApiKeysPanel } from "@/components/settings/api-keys-panel";
import { ConsolePage } from "@/components/console/module-page";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export default async function ApiKeysPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/developers/keys"
      title="API Keys & Service Principals"
      description="Scoped credentials and service principals with expiry and lifecycle. A new secret is shown once, never on a return link or in logs."
    >
      <div data-uxpilot-frame="PLT-DEV-002" className="flex flex-col gap-3">
        <ApiKeysPanel />
      </div>
    </ConsolePage>
  );
}
