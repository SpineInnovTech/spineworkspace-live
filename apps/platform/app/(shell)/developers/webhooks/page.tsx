import { ConsolePage } from "@/components/console/module-page";
import { DeveloperConsole } from "@/components/developers/developer-console";
import { boardScopeKey } from "@/lib/board-scope";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";
export default async function Page() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return (
    <ConsolePage route="/developers/webhooks" binding="bound">
      <DeveloperConsole key={boardScopeKey(access)} scope={access} panel="webhooks" />
    </ConsolePage>
  );
}
