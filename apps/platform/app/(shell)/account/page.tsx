import { SessionRecovery } from "@/components/shell/session-recovery";
import { Banner, InspectorField, InspectorFields, Panel, PlatformBadge, SourceStamp } from "@spineworkspace/design-system";
import { AccessData, AccessTable, formatAccessTime } from "@/components/access/access-data";
import { readConsent, readIdentity, readMemberships } from "@/components/access/owner-api";
import { SignOutButton } from "@/components/access/sign-out-button";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

export default async function PersonalAccessPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const [identity, memberships, consent] = await Promise.all([readIdentity(viewer), readMemberships(viewer), readConsent(viewer)]);

  return (
    <ConsolePage route="/account" title="Personal One Access" description="Review your identity, organization memberships and host consent.">
      <div className="grid max-w-5xl grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Your identity">
          <AccessData state={identity}>
            {(data) => (
              <InspectorFields>
                <InspectorField label="Name" value={data.name ?? "Unreported"} />
                <InspectorField label="Email" value={data.email ?? "Unreported"} />
                <InspectorField label="Organization" value={data.organization ?? viewer.tenantId} />
                <InspectorField label="Membership role" value={data.role ?? "Unreported"} />
                <InspectorField label="Domain access" value={data.allowedDomains?.join(", ") || (data.allowedDomains ? "No domains reported" : "Unreported")} />
              </InspectorFields>
            )}
          </AccessData>
        </Panel>

        <Panel title="Current session" description="Sign-out clears the shared browser session.">
          <InspectorFields>
            <InspectorField label="Principal" value={viewer.userId} mono />
            <InspectorField label="Organization ID" value={viewer.tenantId} mono />
            <InspectorField label="Workspace ID" value={viewer.workspaceId} mono />
            <InspectorField label="Console environment" value={viewer.environment} />
          </InspectorFields>
          <SourceStamp className="mt-3" source={{ name: "Gateway · verified session", contract: "GET /api/v1/workbench/actor" }} />
          <SignOutButton />
        </Panel>

        <Panel title="Organization memberships" description="Active memberships reported for your signed-in identity." className="lg:col-span-2">
          <AccessData state={memberships}>
            {(data) => (
              <>
                <InspectorFields>
                  <InspectorField label="Credential expiry" value={formatAccessTime(data.expiresAt)} />
                  <InspectorField label="Membership policy" value={data.policyVersion ?? "Unreported"} mono />
                </InspectorFields>
                <AccessTable
                  headers={["Organization ID", "Role", "Scope"]}
                  empty="No memberships reported."
                  rows={data.memberships.map((item) => ({
                    id: item.tenantId,
                    cells: [item.tenantId, item.role, item.tenantId === viewer.tenantId ? <PlatformBadge variant="primary">Current organization</PlatformBadge> : "Other membership"],
                  }))}
                />
              </>
            )}
          </AccessData>
        </Panel>

        <Panel title="Host consent history" description="Decisions recorded for your identity in the current organization." className="lg:col-span-2">
          <AccessData state={consent}>
            {(records) => (
              <AccessTable
                headers={["Host", "Decision", "Scopes", "Recorded", "Expires"]}
                empty="Tenancy returned no host consent records for this organization."
                rows={records.map((record) => ({
                  id: record.id,
                  cells: [
                    record.host ?? record.clientId,
                    <span key="decision" className="inline-flex items-center gap-2">
                      {record.decision}
                      {record.effective ? <PlatformBadge variant="success">Effective</PlatformBadge> : null}
                    </span>,
                    record.scopes.join(", ") || "No scopes reported",
                    formatAccessTime(record.createdAt),
                    formatAccessTime(record.expiresAt),
                  ],
                }))}
              />
            )}
          </AccessData>
        </Panel>

        <Banner variant="info" title="Additional account controls" className="lg:col-span-2">
          Linked identities, other devices, token revocation and the full personal grant inventory require One Access management contracts.
        </Banner>
      </div>
    </ConsolePage>
  );
}
