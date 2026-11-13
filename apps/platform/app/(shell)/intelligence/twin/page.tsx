import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { AuthorityChain, Banner, Panel } from "@spineworkspace/design-system";
import { HubSpotWorkReadback } from "@/components/twin/hubspot-work-readback";
import { ApprovalWorkReadback } from "@/components/twin/approval-work-readback";
import { PersonalIntakeReadback } from "@/components/twin/personal-intake-readback";
import { DomainRoles } from "@/components/access/domain-roles";
import { TwinHomeClient } from "@/components/twin/twin-home-client";
import { WorkspaceTwinHome } from "@/components/twin/workspace-twin-home";
import { TWIN_PROPOSAL_ID } from "@/lib/workspace-twin";
import { TWIN_HISTORY_CURSOR } from "@/lib/twin-home-model";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { canReadConsoleData, getViewer } from "@/lib/server/viewer";
import { boardScopeKey } from "@/lib/board-scope";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Home — SpineWorkspace Platform",
  description: "Shared Twin operating home for intent, evidence, and durable runs.",
};

const RUN_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PLAN_ID = /^xpl_[\w-]{1,150}$/;

const HOME_LINKS = new Set(["activate", "integration-manager", "domains", "access", "twin-agents"]);

/** One AI Home over the existing Twin APIs. No client-created identity or domain grants. */
export default async function TwinPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const params = await searchParams;
  const { grantId, workId, planId, personalActivationId, twinProposalId } = params;
  const historyCursor = typeof params.cursor === "string" ? params.cursor : null;
  const scope = JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId, viewer.profile, viewer.environment]);
  const workReference = typeof grantId === "string" && RUN_ID.test(grantId) &&
    typeof workId === "string" && workId.length > 0 && workId.length <= 240 &&
    typeof planId === "string" && PLAN_ID.test(planId)
    ? { grantId: grantId.toLowerCase(), workId, planId }
    : null;
  const hasWorkReference = grantId !== undefined || workId !== undefined || planId !== undefined || personalActivationId !== undefined;
  const approvalReference = grantId === undefined && typeof workId === "string" && workId.length > 0 && workId.length <= 240 &&
    typeof planId === "string" && PLAN_ID.test(planId) ? { workId, planId } : null;
  const personalReference = grantId === undefined && planId === undefined &&
    typeof personalActivationId === "string" && RUN_ID.test(personalActivationId) &&
    typeof workId === "string" && workId.length > 0 && workId.length <= 240
    ? { activationId: personalActivationId.toLowerCase(), workId } : null;
  const savedProposalId = typeof twinProposalId === "string" && TWIN_PROPOSAL_ID.test(twinProposalId) ? twinProposalId : undefined;

  const links = visibleGroupsForRole(CUSTOMER_NAV_GROUPS, viewer.profile)
    .flatMap((group) => group.destinations)
    .filter((destination) => HOME_LINKS.has(destination.id))
    .map((destination) => ({ label: destination.label, href: destination.route }));

  const authorityPanel = () => (
    <div className="flex flex-col gap-4 pt-3">
      <Panel title="Delegation model" description="The policy boundary, not a claim that agents are currently running.">
        <AuthorityChain compact actors={[
          { kind: "user", name: viewer.userId, role: viewer.profile },
          { kind: "twin", name: "Twin", role: `≤ ${viewer.profile}` },
          { kind: "agent", name: "Permitted domain agents", role: "≤ Twin", narrowedBy: "domain pack policy" },
          { kind: "workflow", name: "Workflow steps", role: "≤ Agent", narrowedBy: "capability policy" },
        ]} />
        <p className="mt-3 text-xs leading-5 text-muted-foreground">A denied operation stays denied. Propose-only actions require a separately authorized approver; Twin does not inherit the approver&apos;s role.</p>
      </Panel>
      {canReadConsoleData(viewer) ? <DomainRoles readOnly /> : null}
      <Link href="/intelligence/domains" className="text-sm underline">Review and manage domain access</Link>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-3rem)] min-h-0 flex-col">
      {canReadConsoleData(viewer) && (workReference || approvalReference || personalReference || (hasWorkReference && !workReference && !approvalReference && !personalReference)) ? (
        <div className="max-h-64 shrink-0 overflow-auto border-b border-border px-4 py-3">
          {workReference ? <HubSpotWorkReadback key={scope} scope={boardScopeKey(viewer)} reference={workReference} /> : null}
          {approvalReference ? <ApprovalWorkReadback key={JSON.stringify([scope, approvalReference])} scope={viewer} reference={approvalReference} /> : null}
          {personalReference ? <PersonalIntakeReadback key={JSON.stringify([scope, personalReference])} scope={boardScopeKey(viewer)} reference={personalReference} /> : null}
          {hasWorkReference && !workReference && !approvalReference && !personalReference ? (
            <Banner variant="warning" title="Work link is incomplete">
              Open the saved plan from <Link href="/integrate" className="underline">Integration Manager</Link>.
            </Banner>
          ) : null}
        </div>
      ) : null}
      <div className="min-h-0 flex-1">
        <TwinHomeClient
          key={scope}
          viewer={viewer}
          links={links}
          authorityPanel={authorityPanel()}
          canUseRuntime={canReadConsoleData(viewer)}
          cursor={historyCursor}
          invalidCursor={historyCursor !== null && !TWIN_HISTORY_CURSOR.test(historyCursor)}
          proposalPanel={
            <WorkspaceTwinHome
              links={links}
              initialPlanId={savedProposalId}
              invalidPlan={twinProposalId !== undefined && savedProposalId === undefined}
              canUseRuntime={canReadConsoleData(viewer)}
              authorityPanel={authorityPanel()}
            />
          }
        />
      </div>
    </div>
  );
}
