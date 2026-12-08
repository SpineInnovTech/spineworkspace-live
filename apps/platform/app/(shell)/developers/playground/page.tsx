import { Banner } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { DeveloperConsole } from "@/components/developers/developer-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/developers/playground"
      title="Playground & Evaluations"
      description="Compare read-only results grounded in a selected context bundle and inspect evaluation evidence without dispatching tools."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-AIH-002">
        {viewer.profile !== "admin" ? (
          <Banner variant="info" title="Workspace administrator required">
            Ask your workspace administrator to manage API checks and event receivers.
          </Banner>
        ) : (
          <DeveloperConsole key={boardScopeKey(viewer)} scope={viewer} panel="playground" />
        )}
      </div>
    </ConsolePage>
  );
}
