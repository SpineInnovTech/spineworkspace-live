import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { RoutesPanel } from "@/components/console/configure-panels";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Developers — SpineWorkspace Platform",
};

/** Use the same validated Gateway catalogue as Configure, never a second registry. */
export default async function ApiReferencePage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile === "guest")
    return (
      <ConsolePage route="/developers">
        <Banner variant="info" title="Workspace access needed">
          Ask your workspace administrator for access to the integration reference.
        </Banner>
      </ConsolePage>
    );

  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/developers"
      description="Connect your frontend to the shared Platform using the Gateway's published contract."
    >
      <div className="space-y-5">
        <Panel
          title="Frontend integration"
          description="One shared identity, business context, and governed Work lifecycle."
        >
          <p className="text-sm leading-6 text-muted-foreground">
            Use <code>@spineworkspace/sdk</code> with the configured Gateway origin and the
            signed-in user's verified session. Gateway resolves current membership and workspace
            permissions for each request. A tenant or workspace identifier selects scope; it does
            not grant access.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Discover the contract at <code>/api/v1/platform</code> and its OpenAPI document at{" "}
            <code>/api/v1/platform/openapi.json</code>. The route details below identify SDK
            methods, required permissions, response contracts, and independent readback paths.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            External frontends need an approved exact origin and a verified user session handoff.
            Provider credentials remain with the connection owner. Approval, execution,
            verification, and resuming the same Work record are separate steps.
          </p>
        </Panel>
        <RoutesPanel key={scope} scope={scope} />
      </div>
    </ConsolePage>
  );
}
