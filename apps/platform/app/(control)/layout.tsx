import { ConsoleShell, ControlBoundaryNotice, type ViewerFacts } from "@/components/shell/console-shell";
import { CONTROL_NAV_GROUP } from "@/lib/navigation-catalog";
import { notFound } from "next/navigation";
import { SignInGate } from "@/components/shell/sign-in-gate";
import { operatorConsoleUrl } from "@/lib/operator-console-link";
import { consoleAuthUrl } from "@/lib/server/auth-config";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/**
 * Platform Control Board — operator boundary.
 *
 * Separate route group with its own server check. Without a Console session
 * the operator is sent to the administrator sign-in; a signed-in viewer
 * without the platform-owner claim receives 404: the surface does not exist
 * for them.
 * Same shell, same design language, no customer business-data access.
 */
export default async function ControlLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) return <SignInGate />;
  if (!viewer.platformOwner) notFound();

  const facts: ViewerFacts = {
    userId: viewer.userId,
    tenantId: viewer.tenantId,
    workspaceId: viewer.workspaceId,
    profile: viewer.profile,
    platformOwner: true,
    environment: viewer.environment,
    via: viewer.via,
    surface: "internal-control",
  };

  return (
    <ConsoleShell
      key={JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId])}
      viewer={facts}
      groups={[]}
      controlGroup={CONTROL_NAV_GROUP}
      surface="internal-control"
      session={{ authUrl: consoleAuthUrl() }}
    >
      <ControlBoundaryNotice consoleUrl={operatorConsoleUrl(process.env.PLATFORM_CONSOLE_URL)} />
      {children}
    </ConsoleShell>
  );
}
