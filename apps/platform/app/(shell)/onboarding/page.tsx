import Link from "next/link";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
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
      <div className="flex flex-col gap-4">
        {viewer.profile === "guest" ? (
          <Banner variant="info" title="Workspace access needed">
            Ask your workspace administrator for access to connect tools and review setup.
            <Button asChild variant="link" className="ml-1 h-auto px-0">
              <Link href="/account">Review your access</Link>
            </Button>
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
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate">Open Integration Manager →</Link>
              </Button>
            </Panel>
            <Panel
              title="2. Review workspace configuration"
              description="Review workspace settings and any configuration drafts before applying them. Check the recorded runtime readback for an applied version."
            >
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/configure">Open Configuration Manager →</Link>
              </Button>
            </Panel>
            <Panel
              title="3. Activate and verify"
              description="Start or resume a workspace activation run. Review its checkpoints, blockers, and independent verification before treating activation as complete."
            >
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate/activate">Open Activation Hub →</Link>
              </Button>
            </Panel>
            <Panel
              title="Review your progress"
              description="Use the workspace readiness view to inspect reported setup status and remaining actions."
            >
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/readiness">Check workspace readiness →</Link>
              </Button>
            </Panel>
          </>
        )}
      </div>
    </ConsolePage>
  );
}
