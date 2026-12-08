import { SessionRecovery } from "@/components/shell/session-recovery";
import { Banner, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { AccessData, AccessTable, formatAccessTime } from "@/components/access/access-data";
import { getAdministrationViewer, readMembers } from "@/components/access/owner-api";
import { ConsolePage } from "@/components/console/module-page";

export default async function MembersPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const members = await readMembers(viewer);
  return (
    <ConsolePage
      route="/admin/members"
      title="Members & One Access"
      description="Deny-wins permission simulation, social/SSO identity providers, active sessions and unit-of-operational-work metering."
    >
      <div data-uxpilot-frame="PLT-ORG-002" className="space-y-4">
        <Panel
          title="Member directory"
          description="Membership states and roles are returned by Tenancy."
        >
          <AccessData state={members}>
            {(records) => (
              <AccessTable
                headers={["Member", "Email", "Organization role", "Status", "Invitation expiry"]}
                empty="Tenancy returned no members for this organization."
                rows={records.map((member) => ({
                  id: member.id,
                  cells: [
                    member.name ?? "Unreported",
                    member.email,
                    member.role,
                    <PlatformBadge
                      key="status"
                      variant={
                        member.status === "active"
                          ? "success"
                          : member.status === "invited"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {member.status}
                    </PlatformBadge>,
                    member.status === "invited" ? formatAccessTime(member.expiresAt) : "—",
                  ],
                }))}
              />
            )}
          </AccessData>
        </Panel>
        <Banner title="Invitations and role changes">
          The directory shows existing invitations. Creating an invitation from the console requires
          a sign-in and acceptance path for new members.
        </Banner>
      </div>
    </ConsolePage>
  );
}
