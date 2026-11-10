import Link from "next/link";
import { Banner, Panel } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export default async function OnboardingPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/onboarding"
      title="Set up your workspace"
      description="Connect your tools, review workspace settings, and verify runtime activation."
    >
      <div className="flex max-w-4xl flex-col gap-4">
        {viewer.profile === "guest" ? (
          <Banner variant="info" title="Workspace access needed">
            Ask your workspace administrator for access to connect tools and review setup.
            <Link href="/account" className="ml-1 font-medium underline">
              Review your access
            </Link>
          </Banner>
        ) : (
          <>
            {viewer.profile !== "admin" ? (
              <Banner variant="info" title="Set up with your administrator">
                You can connect your own tools. Your workspace administrator manages configuration
                and runtime activation.
              </Banner>
            ) : null}
            <Panel
              title="1. Connect your tools"
              description="Choose a provider, authorize your account, and review the connection status returned by the provider. Workspace data access requires its own grants."
            >
              <Link href="/integrate" className="text-sm font-medium text-primary hover:underline">
                Open Integration Manager →
              </Link>
            </Panel>
            <Panel
              title="2. Review workspace configuration"
              description="Review workspace settings and any configuration drafts before applying them. Check the recorded runtime readback for an applied version."
            >
              <Link href="/configure" className="text-sm font-medium text-primary hover:underline">
                Open Configuration Manager →
              </Link>
            </Panel>
            <Panel
              title="3. Activate and verify"
              description="Start or resume a workspace activation run. Review its checkpoints, blockers, and independent verification before treating activation as complete."
            >
              <Link
                href="/integrate/activate"
                className="text-sm font-medium text-primary hover:underline"
              >
                Open Activation Hub →
              </Link>
            </Panel>
            <Panel
              title="Review your progress"
              description="Use the workspace readiness view to inspect reported setup status and remaining actions."
            >
              <Link href="/readiness" className="text-sm font-medium text-primary hover:underline">
                Check workspace readiness →
              </Link>
            </Panel>
          </>
        )}
      </div>
    </ConsolePage>
  );
}
