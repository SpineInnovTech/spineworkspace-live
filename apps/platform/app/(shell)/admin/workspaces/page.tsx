import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { getAdministrationViewer, readWorkspaces } from "@/components/access/owner-api";
import { Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";

export const metadata = { title: "Workspaces — SpineWorkspace Platform" };

/** Workspaces: the organization's workspaces as Tenancy reports them. Read-only. */
export default async function Page() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;
  const workspaces = await readWorkspaces(viewer);
  return (
    <ConsolePage
      route="/admin/workspaces"
      title="Organization & Workspaces"
      description="Organization & Workspaces — workspaces returned by Tenancy for this organization."
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-ORG-001">
        <Panel title="Workspaces" description="Tenancy owns workspace records; this view does not create, rename or delete one.">
        <AccessData state={workspaces}>
          {(records) => (
            <AccessTable
              headers={["Workspace", "Type", "Identifier"]}
              empty="Tenancy returned no workspaces for this organization."
              rows={records.map((workspace) => ({
                id: workspace.id,
                cells: [
                  workspace.name,
                  <PlatformBadge key="type" variant="neutral">{workspace.type ?? "unreported"}</PlatformBadge>,
                  <span key="id" className="font-mono text-xs">{workspace.id}</span>,
                ],
              }))}
            />
          )}
        </AccessData>
      </Panel>
      </div>
    </ConsolePage>
  );
}
