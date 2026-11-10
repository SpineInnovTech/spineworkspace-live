import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, Panel, PlatformBadge } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { getViewer } from "@/lib/server/viewer";
import { readApprovalReview } from "@/lib/server/console/approval-review";

export default async function ApprovalReviewPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile !== "admin") notFound();
  const result = await readApprovalReview(viewer, (await params).planId);
  return (
    <ConsolePage
      route="/govern/approvals"
      title="Saved plan review"
      description="Read the saved plan's declared effects and integrity reference."
      actions={
        <Link href="/govern/approvals" className="text-sm font-medium text-primary underline">
          Back to approval queue
        </Link>
      }
    >
      <div className="max-w-5xl space-y-4">
        <Banner title="Read-only plan summary">
          Review the full action inputs and make decisions in the workflow that prepared this plan.
          This Console cannot record an approval or rejection, or start execution. This summary does
          not establish execution status.
        </Banner>
        {result.state === "ready" ? (
          <>
            <Panel
              title={result.review.capabilityId}
              description="Saved by Govern; the complete plan hash is checked before this summary is shown."
            >
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd className="break-all font-mono">{result.review.planId}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Tool capability</dt>
                  <dd>{result.review.toolCapabilityId}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Risk</dt>
                  <dd>
                    <PlatformBadge variant="neutral">{result.review.risk}</PlatformBadge>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Reversibility</dt>
                  <dd>{result.review.reversibility}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Prepared</dt>
                  <dd>{formatAccessTime(result.review.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Plan hash</dt>
                  <dd className="break-all font-mono text-xs">{result.review.planHash}</dd>
                </div>
              </dl>
            </Panel>
            <Panel
              title="Declared effects"
              description="These are the changes the plan proposes, not verified outcomes."
            >
              <AccessTable
                headers={["Operation", "Target", "Description"]}
                empty="This saved plan declares no effects."
                rows={result.review.effects.map((effect, index) => ({
                  id: String(index),
                  cells: [
                    effect.operation,
                    `${effect.targetType}${effect.targetId ? ` · ${effect.targetId}` : ""}`,
                    effect.description,
                  ],
                }))}
              />
            </Panel>
          </>
        ) : (
          <Banner
            variant="warning"
            title={
              result.state === "not_found"
                ? "Plan not available in this workspace"
                : result.state === "denied"
                  ? "Plan review access denied"
                  : "Plan review unavailable"
            }
          >
            {result.state === "not_found"
              ? "The plan may belong to a different workspace or require its personal grant owner."
              : result.state === "denied"
                ? "Your current verified session cannot read this plan."
                : "The plan owner could not provide a verified summary. Refresh to try again."}
          </Banner>
        )}
      </div>
    </ConsolePage>
  );
}
