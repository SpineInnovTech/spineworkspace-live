import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { IntegrationManager } from "@/components/integration-manager/integration-manager";
import { OrganizationInstallations } from "@/components/integration-manager/organization-installations";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Integrate — SpineWorkspace Platform",
};

/**
 * Integration Manager — the customer view over verified provider
 * authorizations and governed connection references.
 */
export default async function IntegrationManagerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const provider =
    typeof query.provider === "string" && /^[a-z0-9_-]{1,64}$/i.test(query.provider)
      ? query.provider
      : "";
  const app = typeof query.app === "string" && /^[a-z0-9_]{1,64}$/.test(query.app) ? query.app : "";
  const initialView =
    query.view === "connections" || query.view === "activity" || query.view === "apps"
      ? query.view
      : "browse";
  const initialConnectionId =
    typeof query.connection === "string" && /^[a-z0-9_-]{1,256}$/i.test(query.connection)
      ? query.connection
      : "";
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const scope = boardScopeKey(viewer);
  return (
    <ConsolePage
      route="/integrate"
      title="Integration Manager"
      description="Manage governed provider connections across workspaces."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-INT-001" className="flex flex-col gap-4">
        <IntegrationManager
          key={JSON.stringify([scope, initialView, provider, app, initialConnectionId])}
          scope={scope}
          initialProvider={provider}
          initialView={initialView}
          initialApp={app}
          initialConnectionId={initialConnectionId}
          canInspectSync={viewer.profile === "admin"}
          canConnect={viewer.profile !== "guest"}
        />
        {viewer.profile !== "guest" ? (
          <OrganizationInstallations
            key={`organization:${scope}`}
            scope={scope}
            canAdminister={viewer.profile === "admin"}
          />
        ) : null}
      </div>
    </ConsolePage>
  );
}
