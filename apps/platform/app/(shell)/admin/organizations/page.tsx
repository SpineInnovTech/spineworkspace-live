import { SessionRecovery } from "@/components/shell/session-recovery";
import { Banner, InspectorField, InspectorFields, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { getAdministrationViewer, readIdentity, readWorkspaces } from "@/components/access/owner-api";
import { ConsolePage } from "@/components/console/module-page";

export default async function OrganizationsPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const [identity, workspaces] = await Promise.all([readIdentity(viewer), readWorkspaces(viewer)]);
  return (
    <ConsolePage
      route="/admin/organizations"
      title="Organization & Workspaces"
      description="Organization & Workspaces — inspect the current organization and its workspace directory."
    >
      <div data-uxpilot-frame="PLT-ORG-001" className="space-y-4">
        <Banner variant="info" title="Discovery is not authorization">
          Listed connectors and workspaces do not grant access. One Access roles determine who can use
          each resource.
        </Banner>
        <Panel title="Current organization">
          <AccessData state={identity}>
            {(data) => (
              <InspectorFields>
                <InspectorField label="Name" value={data.organization ?? "Unreported"} />
                <InspectorField label="Organization ID" value={viewer.tenantId} mono />
                <InspectorField label="Slug" value={data.organizationSlug ?? "Unreported"} mono />
                <InspectorField label="Tenancy plan" value={data.plan ?? "Unreported"} />
                <InspectorField label="Your role" value={data.role ?? "Unreported"} />
              </InspectorFields>
            )}
          </AccessData>
        </Panel>
        <Panel title="Workspaces">
          <AccessData state={workspaces}>
            {(records) => (
              <AccessTable
                headers={["Workspace", "Workspace ID", "Type", "Session"]}
                empty="Tenancy returned no workspaces for this organization."
                rows={records.map((workspace) => ({
                  id: workspace.id,
                  cells: [
                    workspace.name,
                    <code key="id">{workspace.id}</code>,
                    workspace.type ?? "Unreported",
                    workspace.id === viewer.workspaceId ? <PlatformBadge variant="primary">Current workspace</PlatformBadge> : null,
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
