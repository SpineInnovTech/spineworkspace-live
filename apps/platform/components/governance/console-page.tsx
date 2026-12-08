import { notFound } from "next/navigation";
import type { GovernanceConsoleView } from "@spineworkspace/contracts";
import { ConsolePage } from "@/components/console/module-page";
import { ActivityReadinessPage } from "@/components/overview/activity-readiness-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { readGovernanceConsole } from "@/lib/server/console/governance";
import { GovernanceConsolePanel } from "./console-panel";

export async function GovernanceConsolePage({ view }: { view: GovernanceConsoleView }) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile === "guest" || view !== "activity" && viewer.profile !== "admin") notFound();
  const initial = await readGovernanceConsole(viewer, view);
  const scope = { tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, principalId: viewer.userId };
  const panel = <GovernanceConsolePanel key={`${boardScopeKey(viewer)}:${view}`} view={view} scope={scope} initial={initial} />;
  if (view === "activity" || view === "executions") {
    return <ActivityReadinessPage route={view === "activity" ? "/activity" : "/govern/executions"} profile={viewer.profile}>{panel}</ActivityReadinessPage>;
  }
  return <ConsolePage route={`/govern/${view}`} binding="bound">{panel}</ConsolePage>;
}
