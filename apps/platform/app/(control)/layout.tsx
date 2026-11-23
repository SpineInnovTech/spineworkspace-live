import { ConsoleShell, ControlBoundaryNotice, type ViewerFacts } from "@/components/shell/console-shell";
import { CONTROL_NAV_GROUP } from "@/lib/navigation-catalog";
import { operatorConsoleUrl } from "@/lib/operator-console-link";
import { requirePlatformOwner } from "@/lib/server/viewer";
import { sessionOwnerOrigin } from "@/lib/session-renewal";
import { platformLoginUrl } from "@/lib/platform-login";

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
  surface: "customer-platform",
  };

  return (
    <ConsoleShell
      key={JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId])}
      viewer={facts}
      groups={[]}
      controlGroup={CONTROL_NAV_GROUP}
      surface="control"
      session={{ ownerOrigin: sessionOwnerOrigin(process.env.ONE_ACCESS_LOGIN_URL ?? null), loginUrl: platformLoginUrl(process.env.ONE_ACCESS_LOGIN_URL ?? null) }}
    >
      <ControlBoundaryNotice consoleUrl={operatorConsoleUrl(process.env.PLATFORM_CONSOLE_URL)} />
      {children}
    </ConsoleShell>
  );
}
