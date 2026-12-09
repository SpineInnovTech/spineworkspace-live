import { ConsolePage } from "@/components/console/module-page";
import { DeveloperConsole } from "@/components/developers/developer-console";
import { boardScopeKey } from "@/lib/board-scope";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";
export default async function Page() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage
      route="/developers/webhooks"
      title="Webhooks & Deliveries"
      description="Receiver status, delivery attempts and authorized payload metadata. Signing secrets stay hidden."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-DEV-003">
        <DeveloperConsole key={boardScopeKey(access)} scope={access} panel="webhooks" />
      </div>
    </ConsolePage>
  );
}
