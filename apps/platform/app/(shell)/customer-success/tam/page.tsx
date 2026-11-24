import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";
import { TamWorkbench } from "@/components/workbench-framework/TamWorkbench";

export const dynamic = "force-dynamic";

export default async function TAMWorkbenchPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/customer-success/tam"
      title="Technical Account Management"
      description="Technical onboarding, implementation tracking, escalation management"
    >
      <TamWorkbench profile={viewer.profile} />
    </ConsolePage>
  );
}
