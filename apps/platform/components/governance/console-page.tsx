import { notFound } from "next/navigation";
import type { GovernanceConsoleView } from "@spineworkspace/contracts";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";
import { readGovernanceConsole } from "@/lib/server/console/governance";
import { GovernanceConsolePanel } from "./console-panel";

export async function GovernanceConsolePage({ view, initialPlanId }: { view: GovernanceConsoleView; initialPlanId?: string }) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile === "guest" || view !== "activity" && viewer.profile !== "admin") notFound();
  const initial = await readGovernanceConsole(viewer, view);
  const scope = { tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, principalId: viewer.userId };
  return <ConsolePage route={view === "activity" ? "/activity" : `/govern/${view}`} binding="bound">
    <GovernanceConsolePanel key={`${boardScopeKey(viewer)}:${view}:${initialPlanId ?? ""}`} view={view} scope={scope} initial={initial} initialFilter={initialPlanId ?? ""} />
  </ConsolePage>;
}
