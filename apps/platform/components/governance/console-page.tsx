import { notFound } from "next/navigation";
import type { ReactNode } from "react";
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
  if (viewer.profile === "guest" || (view !== "activity" && viewer.profile !== "admin")) notFound();
  const initial = await readGovernanceConsole(viewer, view);
  const scope = {
    tenantId: viewer.tenantId,
    workspaceId: viewer.workspaceId,
    principalId: viewer.userId,
  };
  const panel = (
    <GovernanceConsolePanel
      key={`${boardScopeKey(viewer)}:${view}`}
      view={view}
      scope={scope}
      initial={initial}
    />
  );
  if (view === "activity" || view === "executions") {
    const executions = view === "executions";
    return (
      <ActivityReadinessPage
        route={executions ? "/govern/executions" : "/activity"}
        profile={viewer.profile}
        title={executions ? "Hermes Executions & Readback" : undefined}
        description={
          executions
            ? "Provider execution receipts compared with independent readback. Mismatch or pending stays unresolved; reconciliation is never claimed early."
            : undefined
        }
        frame={executions ? "PLT-GOV-003" : undefined}
      >
        {panel}
      </ActivityReadinessPage>
    );
  }
  const frame =
    view === "policies"
      ? {
          title: "Governance Policies",
          description:
            "Approval rules, policy versions and decision history under the tenant policy version.",
        }
      : {
          title: "Fortress Audit & Traces",
          description:
            "Search the tamper-evident audit chain by correlation id, planHash or work_id; a missing observation shows as a gap, never as success.",
        };
  return (
    <ConsolePage
      route={`/govern/${view}`}
      binding="bound"
      title={frame.title}
      description={frame.description}
    >
      {view === "policies" ? (
        <PoliciesFrame>{panel}</PoliciesFrame>
      ) : (
        <AuditFrame>{panel}</AuditFrame>
      )}
    </ConsolePage>
  );
}

/** PLT-GOV-002 — Governance Policies frame wrapper. */
function PoliciesFrame({ children }: { children: ReactNode }) {
  return <div data-uxpilot-frame="PLT-GOV-002">{children}</div>;
}

/** PLT-GOV-004 — Fortress Audit & Traces frame wrapper. */
function AuditFrame({ children }: { children: ReactNode }) {
  return <div data-uxpilot-frame="PLT-GOV-004">{children}</div>;
}
