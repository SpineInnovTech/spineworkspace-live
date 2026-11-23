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

  // Determine the canonical surface from the viewer's profile and tenant context.
  let surface: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench" =
    "customer-platform";
  if (viewer.platformOwner) surface = "internal-control";
  else if (
    viewer.profile?.toLowerCase().includes("admin") ||
    viewer.profile?.toLowerCase().includes("platform")
  )
    surface = "platform-administration";
  // Human Workbench surface is determined by role and domain grants;
  // default to customer-platform for authenticated non-operator users.

  const facts: ViewerFacts = {
    userId: viewer.userId,
    tenantId: viewer.tenantId,
    workspaceId: viewer.workspaceId,
    profile: viewer.profile,
    platformOwner: viewer.platformOwner,
    environment: viewer.environment,
    via: viewer.via,
    surface,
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
