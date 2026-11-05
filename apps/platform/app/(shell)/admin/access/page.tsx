import { AuthorityChain, Banner, InspectorField, InspectorFields, Panel, PlatformBadge, SourceStamp } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/**
 * One Access — the viewer's resolved claims, exactly as the server sees them.
 * Replaces the console-local `UserRole` model: there is no role here to edit.
 */
export default async function OneAccessPage() {
  const viewer = await getViewer();
  if (!viewer) return null;

  return (
    <ConsolePage route="/admin/access" description="Claims issued once by One Access and consumed everywhere.">
      <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
        <Panel title="Session claims" description="Resolved server-side from the shared session cookie.">
          <InspectorFields>
            <InspectorField label="Principal" value={viewer.userId} mono />
            <InspectorField label="Profile" value={viewer.profile} mono />
            <InspectorField label="Tenant" value={viewer.tenantId} mono />
            <InspectorField label="Environment" value={viewer.environment} mono />
            <InspectorField
              label="Platform owner"
              value={<PlatformBadge variant={viewer.platformOwner ? "primary" : "neutral"}>{viewer.platformOwner ? "yes" : "no"}</PlatformBadge>}
            />
            <InspectorField
              label="Established via"
              value={<PlatformBadge variant={viewer.via === "session" ? "success" : "warning"}>{viewer.via}</PlatformBadge>}
            />
          </InspectorFields>
          <div className="mt-3">
            <SourceStamp source={{ name: "lib/server/session · iw_session", contract: "HMAC-SHA256 signed cookie", verifiedAt: new Date().toISOString() }} />
          </div>
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel title="Delegation" description="Who runs as these claims">
            <AuthorityChain
              compact
              actors={[
                { kind: "user", name: viewer.userId, role: viewer.profile },
                { kind: "twin", name: "Twin", role: `≤ ${viewer.profile}` },
              ]}
            />
          </Panel>
          <Banner variant="info" title="Grants, sessions and host access">
            Need the <span className="font-mono">one-access.grants</span> contract. The console
            shows no grant until One Access publishes it.
          </Banner>
        </div>
      </div>
    </ConsolePage>
  );
}
