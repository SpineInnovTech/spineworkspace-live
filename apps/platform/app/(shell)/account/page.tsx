import { SessionRecovery } from "@/components/shell/session-recovery";
import {
  Banner,
  Button,
  InspectorField,
  InspectorFields,
  Panel,
  PlatformBadge,
  SourceStamp,
} from "@spineworkspace/design-system/primitives";
import { AccessData, AccessTable, formatAccessTime } from "@/components/access/access-data";
import { readIdentity, readMemberships } from "@/components/access/owner-api";
import { AccessGrants } from "@/components/access/access-grants";
import { safeAccountReturnPath } from "@/lib/account-return";
import Link from "next/link";
import { SignOutButton } from "@/components/access/sign-out-button";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

export default async function PersonalAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const [identity, memberships, params] = await Promise.all([
    readIdentity(viewer),
    readMemberships(viewer),
    searchParams,
  ]);
  const returnTo = safeAccountReturnPath(
    typeof params.returnTo === "string" ? params.returnTo : null
  );

  return (
    <ConsolePage
      route="/account"
      title="Personal One Access"
      description="Review your identity, organization memberships and host consent."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Your identity">
          <AccessData state={identity}>
            {(data) => (
              <InspectorFields>
                <InspectorField label="Name" value={data.name ?? "Unreported"} />
                <InspectorField label="Email" value={data.email ?? "Unreported"} />
                <InspectorField label="Organization" value={data.organization ?? viewer.tenantId} />
                <InspectorField label="Membership role" value={data.role ?? "Unreported"} />
                <InspectorField
                  label="Domain access"
                  value={
                    data.allowedDomains?.join(", ") ||
                    (data.allowedDomains ? "No domains reported" : "Unreported")
                  }
                />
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
          <SourceStamp
            className="mt-3"
            source={{ name: "Gateway · verified session", contract: "GET /api/v1/workbench/actor" }}
          />
          <SignOutButton />
        </Panel>

        <Panel
          title="Organization memberships"
          description="Active memberships reported for your signed-in identity."
          className="lg:col-span-2"
        >
          <AccessData state={memberships}>
            {(data) => (
              <>
                <InspectorFields>
                  <InspectorField
                    label="Credential expiry"
                    value={formatAccessTime(data.expiresAt)}
                  />
                  <InspectorField
                    label="Membership policy"
                    value={data.policyVersion ?? "Unreported"}
                    mono
                  />
                </InspectorFields>
                <AccessTable
                  headers={["Organization ID", "Role", "Scope"]}
                  empty="No memberships reported."
                  rows={data.memberships.map((item) => ({
                    id: item.tenantId,
                    cells: [
                      item.tenantId,
                      item.role,
                      item.tenantId === viewer.tenantId ? (
                        <PlatformBadge variant="primary">Current organization</PlatformBadge>
                      ) : (
                        "Other membership"
                      ),
                    ],
                  }))}
                />
              </>
            )}
          </AccessData>
        </Panel>

        <section id="host-consent" className="lg:col-span-2">
          <AccessGrants />
        </section>
        {returnTo ? (
          <Button asChild variant="link" className="h-auto justify-start px-0 lg:col-span-2">
            <Link href={returnTo}>Return to your Work</Link>
          </Button>
        ) : null}

        <Banner variant="info" title="Additional account controls" className="lg:col-span-2">
          Provider connection access is managed in Integrations. MCP OAuth permissions remain with
          the existing authorization service. Linked identity and other-device management are not
          available on this page.
        </Banner>
      </div>
    </ConsolePage>
  );
}
