import { ConsolePage } from "@/components/console/module-page";
import { ControlPlaneOverview } from "@/components/control-plane/control-plane-overview";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { readControlPlane } from "@/lib/control-plane/estate";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Control plane overview — SpineWorkspace Platform",
};

/**
 * Control plane overview — the wired console front page.
 *
 * Internal-control read: it describes the estate behind every workspace (Worker names, configuration paths,
 * environments, bindings, release membership), so it admits platform owners only. The shell layout requires only a
 * verified session, and a customer organization's administrator is not a platform owner, so the check is made here,
 * on the server, before the estate is read (AGENTS.md: server-checked, operator-only Control Board access).
 *
 * The read model is a pure function over committed inventories, so this page cannot report a runtime fact it has not
 * observed; anything unmeasured names the contract that would fill it.
 */
export default async function ControlPlanePage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  if (!viewer.platformOwner) {
    return (
      <ConsolePage route="/control-plane" linkCurrent>
        <p className="max-w-3xl rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          The control plane overview describes the platform&apos;s own estate. It is available to platform operators
          only, and shows everyone else nothing about the infrastructure behind their workspace.
        </p>
      </ConsolePage>
    );
  }

  return <ControlPlaneOverview read={readControlPlane()} environment="production" />;
}
