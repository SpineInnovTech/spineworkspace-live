import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, Panel, PlatformBadge } from "@spineworkspace/design-system";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { ConsolePage } from "@/components/console/module-page";
import { readApprovalQueue } from "@/lib/server/console/approvals";
import { getViewer } from "@/lib/server/viewer";

export default async function ApprovalsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile !== "admin") notFound();

  const queue = await readApprovalQueue(viewer);
  return (
    <ConsolePage
      route="/govern/approvals"
      description="See the Govern plans in this workspace that require approval and have no recorded dispatch."
      actions={<div className="flex flex-wrap gap-4 text-sm font-medium text-primary">
        <Link href="/govern/executions" className="hover:underline">Execution receipts</Link>
        <Link href="/integrate" className="hover:underline">Open Integration Manager</Link>
      </div>}
    >
      <div className="max-w-6xl space-y-4">
        {queue.state === "denied" ? <Banner variant="warning" title="Approval queue access denied">Your current session cannot read this workspace queue.</Banner> : null}
        {queue.state === "unbound" ? <Banner title="Approval queue is unavailable">Gateway ingress is required to reach Govern.</Banner> : null}
        {queue.state === "unavailable" ? <Banner variant="warning" title="Approval queue could not be loaded">Refresh to check Govern again.</Banner> : null}
        {queue.state === "ready" ? (
          <Panel title="Workspace approval queue" description="Review complete action inputs, approve or reject an exact plan, and follow its execution receipt.">
            <AccessTable
              headers={["Request", "Plan", "Work", "Requested", "Expires", "Review"]}
              empty="Govern returned no unexpired plans requiring approval without a dispatch record."
              rows={queue.approvals.map((row, index) => ({
                id: row.kind === "workspace" ? row.planId + index : `personal-${index}`,
                cells: [
                  row.kind === "workspace" ? row.capabilityId : "Personal HubSpot update",
                  row.kind === "workspace" ? <code key="plan">{row.planId}</code> : <PlatformBadge key="plan" variant="neutral">Restricted</PlatformBadge>,
                  row.kind === "workspace" && row.workId
                    ? <Link key="work" href={{ pathname: "/intelligence/twin", query: { workId: row.workId, planId: row.planId } }}
                        prefetch={false} className="text-primary underline underline-offset-4">Open in Twin</Link>
                    : "—",
                  formatAccessTime(row.issuedAt),
                  formatAccessTime(row.expiresAt),
                  row.kind === "workspace"
                    ? <Link key="review" href={`/govern/approvals/${encodeURIComponent(row.planId)}`} prefetch={false}
                        className="font-medium text-primary underline underline-offset-4">Review and decide · {row.risk} risk</Link>
                    : row.work
                      ? <Link
                          key="work"
                          href={{ pathname: "/intelligence/twin", query: { ...row.work } }}
                          prefetch={false}
                          className="font-medium text-primary underline underline-offset-4"
                        >Open Work in Twin</Link>
                      : "Review restricted to the grant owner",
                ],
              }))}
            />
            {queue.truncated ? <p className="mt-3 text-sm text-muted-foreground">Showing the newest 50 matching plans.</p> : null}
          </Panel>
        ) : null}
      </div>
    </ConsolePage>
  );
}
