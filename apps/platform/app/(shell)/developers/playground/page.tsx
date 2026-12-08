import Link from "next/link";
import { Banner, Button } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { DeveloperConsole } from "@/components/developers/developer-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "API Playground | SpineWorkspace Platform" };

export default async function ApiPlaygroundPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/developers/playground"
      title="API Playground"
      description="Run approved Gateway API reads with your workspace session and inspect the recorded response."
      binding="bound"
      actions={
        viewer.profile === "admin" ? (
          <>
            <Button asChild size="sm" variant="outline">
              <Link href="/developers/keys">Manage scoped keys</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/developers">API & SDK reference</Link>
            </Button>
          </>
        ) : undefined
      }
    >
      {viewer.profile !== "admin" ? (
        <Banner variant="info" title="Workspace administrator required">
          Ask your workspace administrator to run Gateway API checks.
        </Banner>
      ) : (
        <div data-uxpilot-frame="PLT-DEV-001">
          <DeveloperConsole key={boardScopeKey(viewer)} scope={viewer} panel="playground" />
        </div>
      )}
    </ConsolePage>
  );
}
