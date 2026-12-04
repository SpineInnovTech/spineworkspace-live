import { ConsolePage } from "@/components/console/module-page";
import { OperatorConsole } from "@/components/operations/operator-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Operator Console — SpineWorkspace Platform",
};

/**
 * Operator Console — internal-control surface.
 *
 * The estate it describes is the platform's own infrastructure, so the page admits platform owners only. A customer
 * organization's administrator holds `profile: "admin"` for their tenant, not authority over the platform: that is what
 * `platformOwner` distinguishes (AGENTS.md: server-checked, operator-only access to internal Control Board surfaces).
 * Everyone else sees why it is closed rather than an empty console that looks broken.
 */
export default async function OperationsCenterPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  if (!viewer.platformOwner) {
    return (
      <ConsolePage route="/operations/center" linkCurrent>
        <p className="max-w-3xl rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          The Operator Console reads the platform&apos;s own estate — workers, environments, bindings and release
          units. It is available to platform operators only, and shows everyone else nothing about the infrastructure
          behind their workspace.
        </p>
      </ConsolePage>
    );
  }

  return <OperatorConsole />;
}
