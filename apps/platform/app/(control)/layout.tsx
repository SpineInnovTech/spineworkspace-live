import { ConsoleShell, ControlBoundaryNotice, type ViewerFacts } from "@/components/shell/console-shell";
import { CONTROL_NAV_GROUP, CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { requirePlatformOwner } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/**
 * Platform Control Board — operator boundary.
 *
 * Separate route group with its own server check. A viewer without the
 * platform-owner claim receives 404: the surface does not exist for them.
 * Same shell, same design language, no customer business-data access.
 */
export default async function ControlLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requirePlatformOwner();

  const facts: ViewerFacts = {
    userId: viewer.userId,
    tenantId: viewer.tenantId,
    workspaceId: viewer.workspaceId,
    profile: viewer.profile,
    platformOwner: true,
    environment: viewer.environment,
    via: viewer.via,
  };

  return (
    <ConsoleShell
      key={JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId])}
      viewer={facts}
      groups={visibleGroupsForRole(CUSTOMER_NAV_GROUPS, viewer.profile)}
      controlGroup={CONTROL_NAV_GROUP}
      surface="control"
    >
      <ControlBoundaryNotice />
      {children}
    </ConsoleShell>
  );
}
