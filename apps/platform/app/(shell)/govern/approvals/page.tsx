import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, Button, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { ConsolePage } from "@/components/console/module-page";
import { readApprovalQueue } from "@/lib/server/console/approvals";
import { catalogDeepLink, GOVERN_APPROVAL_INBOX_IDS } from "@/lib/govern-console-ids";
import { twinHomeHref } from "@/lib/console-navigation";
import { getViewer } from "@/lib/server/viewer";

export default async function ApprovalsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile !== "admin") notFound();

  const queue = await readApprovalQueue(viewer);
  return (
    <ConsolePage
      route="/govern/approvals"
      description={`See the Govern plans in this workspace that require approval and have no recorded dispatch. Screen ${GOVERN_APPROVAL_INBOX_IDS.screen} · page ${GOVERN_APPROVAL_INBOX_IDS.page}.`}
      actions={
        <>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href={catalogDeepLink(GOVERN_APPROVAL_INBOX_IDS.screen)}>Screen catalog</Link>
          </Button>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/integrate">Open Integration Manager</Link>
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {queue.state === "denied" ? <Banner variant="warning" title="Approval queue access denied">Your current session cannot read this workspace queue.</Banner> : null}
        {queue.state === "unbound" ? <Banner title="Approval queue is unavailable">Gateway ingress is required to reach Govern.</Banner> : null}
        {queue.state === "unavailable" ? <Banner variant="warning" title="Approval queue could not be loaded">Refresh to check Govern again.</Banner> : null}
        {queue.state === "ready" ? (
          <Panel title="Workspace approval queue" description="Review complete action inputs, approve or reject an exact plan, and follow its execution receipt.">
            <AccessTable
              headers={["Request", "Plan", "Requested", "Expires", "Review"]}
              empty="Govern returned no unexpired plans requiring approval without a dispatch record."
              rows={queue.approvals.map((row, index) => ({
                id: row.kind === "workspace" ? row.planId + index : `personal-${index}`,
                cells: [
                  row.kind === "workspace" ? row.capabilityId : "Personal HubSpot update",
                  row.kind === "workspace" ? <code key="plan">{row.planId}</code> : <PlatformBadge key="plan" variant="neutral">Restricted</PlatformBadge>,
                  formatAccessTime(row.issuedAt),
                  formatAccessTime(row.expiresAt),
                  row.kind === "workspace"
                    ? <Button asChild key="review" variant="link" className="h-auto px-0">
                        <Link href={`/govern/approvals/${encodeURIComponent(row.planId)}`} prefetch={false}>
                          Review and decide · {row.risk} risk
                        </Link>
                      </Button>
                    : row.work
                      ? <Button asChild key="work" variant="link" className="h-auto px-0">
                          <a href={twinHomeHref(Object.fromEntries(Object.entries(row.work).map(([key, value]) => [key, String(value)])))}>
                            Open Twin in the Workbench
                          </a>
                        </Button>
                      : "Review restricted to the grant owner",
                ],
              }))}
            />
            {queue.truncated ? <p className="mt-3 text-sm leading-6 text-muted-foreground">Showing the newest 50 matching plans.</p> : null}
          </Panel>
        ) : null}
      </div>
    </ConsolePage>
  );
}
