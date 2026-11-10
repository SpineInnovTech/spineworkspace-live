import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { AuthorityChain, Banner, CANONICAL_DOMAINS, PageHeader, Panel, RoleMatrix, type RoleMatrixRow } from "@spineworkspace/design-system";
import { HubSpotWorkReadback } from "@/components/twin/hubspot-work-readback";
import { ApprovalWorkReadback } from "@/components/twin/approval-work-readback";
import { PersonalIntakeReadback } from "@/components/twin/personal-intake-readback";
import { TwinHomeClient } from "@/components/twin/twin-home-client";
import type { ViewerFacts } from "@/components/shell/console-shell";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { canReadConsoleData, getViewer } from "@/lib/server/viewer";
import { boardScopeKey } from "@/lib/board-scope";

export const dynamic = "force-dynamic";

const RUN_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const PLAN_ID = /^xpl_[\w-]{1,150}$/;

const ACTIONS = [{ id: "read", label: "Read context" }, { id: "propose", label: "Propose" }, { id: "execute", label: "Execute" }];
const HOME_LINKS = new Set(["activate", "integration-manager", "domains", "access", "twin-agents"]);

/** One Home over the existing Twin API. No client-created identity or domain grants. */
export default async function TwinPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const { cursor, grantId, workId, planId, personalActivationId } = await searchParams;
  const historyCursor = typeof cursor === "string" && RUN_ID.test(cursor) ? cursor.toLowerCase() : null;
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

  const facts: ViewerFacts = {
    userId: viewer.userId, tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, profile: viewer.profile,
    platformOwner: viewer.platformOwner, environment: viewer.environment, via: viewer.via,
  };
  const links = visibleGroupsForRole(CUSTOMER_NAV_GROUPS, viewer.profile)
    .flatMap((group) => group.destinations)
    .filter((destination) => HOME_LINKS.has(destination.id))
    .map((destination) => ({ label: destination.label, href: destination.route }));
  const rows: RoleMatrixRow[] = CANONICAL_DOMAINS.map((domain) => ({
    id: domain.id, label: domain.label, role: undefined,
    cells: { read: "not-configured", propose: "not-configured", execute: "not-configured" },
  }));

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader title="Twin Home" description="Your objectives, evidence and continuity. One Twin, acting within your access."
        breadcrumb={<nav aria-label="Breadcrumb"><Link href="/" className="hover:text-foreground">Platform</Link><span aria-hidden="true"> / </span><span>Twin Home</span></nav>} />
      <div className="flex-1 px-4 py-5 lg:px-6">
        {canReadConsoleData(viewer) && workReference ? (
          <HubSpotWorkReadback key={scope} scope={boardScopeKey(viewer)} reference={workReference} />
        ) : null}
        {canReadConsoleData(viewer) && approvalReference ? <ApprovalWorkReadback
          key={JSON.stringify([scope, approvalReference])} scope={viewer} reference={approvalReference} /> : null}
        {canReadConsoleData(viewer) && personalReference ? <PersonalIntakeReadback
          key={JSON.stringify([scope, personalReference])} scope={boardScopeKey(viewer)} reference={personalReference} /> : null}
        {hasWorkReference && !workReference && !approvalReference && !personalReference ? (
          <Banner variant="warning" title="Work link is incomplete">
            Open the saved plan from <Link href="/integrate" className="underline">Integration Manager</Link>.
          </Banner>
        ) : null}
        <TwinHomeClient key={JSON.stringify([scope, historyCursor, cursor !== undefined])} viewer={facts} links={links}
          cursor={historyCursor} invalidCursor={cursor !== undefined && historyCursor === null}
          canUseRuntime={canReadConsoleData(viewer)}
          authorityPanel={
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
              <Panel title="Domain access" description="Read-only projection. Per-domain authority is not yet bound to this Home.">
                <RoleMatrix rows={rows} actions={ACTIONS} />
                <p className="mt-2 text-xs text-muted-foreground">Source required: <code>one-access.domain-roles</code>. No roles are inferred from a domain label.</p>
              </Panel>
            </div>
          }
        />
      </div>
    </div>
  );
}
