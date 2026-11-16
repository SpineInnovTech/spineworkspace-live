import { ConsoleShell, type ViewerFacts } from "@/components/shell/console-shell";
import { SignInGate } from "@/components/shell/sign-in-gate";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { operatorConsoleNavigation } from "@/lib/operator-console-link";
import { getViewer } from "@/lib/server/viewer";
import { sessionOwnerOrigin } from "@/lib/session-renewal";
import { platformLoginUrl } from "@/lib/platform-login";

export const dynamic = "force-dynamic";

/**
 * Console boundary. The viewer is resolved on the server; navigation visibility
 * and the Control Board entry are decided here and passed down as data. No
 * client flag participates in authorization.
 */
export default async function ShellLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) {
    return <SignInGate loginUrl={process.env.ONE_ACCESS_LOGIN_URL ?? null} />;
  }

  const facts: ViewerFacts = {
    userId: viewer.userId,
    tenantId: viewer.tenantId,
    workspaceId: viewer.workspaceId,
    profile: viewer.profile,
    platformOwner: viewer.platformOwner,
    environment: viewer.environment,
    via: viewer.via,
  };

  return (
    <ConsoleShell
      key={JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId])}
      viewer={facts}
      groups={visibleGroupsForRole(CUSTOMER_NAV_GROUPS, viewer.profile)}
      controlGroup={viewer.platformOwner ? operatorConsoleNavigation(process.env.PLATFORM_CONSOLE_URL) : null}
      surface="console"
      session={{ ownerOrigin: sessionOwnerOrigin(process.env.ONE_ACCESS_LOGIN_URL ?? null), loginUrl: platformLoginUrl(process.env.ONE_ACCESS_LOGIN_URL ?? null) }}
    >
      {children}
    </ConsoleShell>
  );
}
