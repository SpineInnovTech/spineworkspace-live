import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, Button, consoleFieldLabelClass, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleFactValueClass } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { getViewer } from "@/lib/server/viewer";
import { readApprovalReview } from "@/lib/server/console/approval-review";
import { ApprovalAuthorityChain } from "@/components/approvals/approval-authority-chain";
import { ApprovalReviewGlance } from "@/components/approvals/approval-review-glance";
import { ApprovalDecision } from "@/components/approvals/approval-decision";
import { boardScopeKey } from "@/lib/board-scope";
import { catalogDeepLink, GOVERN_APPROVAL_DETAIL_IDS } from "@/lib/govern-console-ids";

export default async function ApprovalReviewPage({
  params,
}: {
  params: Promise<{ planId: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  if (viewer.profile !== "admin") notFound();
  const result = await readApprovalReview(viewer, (await params).planId);
  const review = result.state === "ready" ? result.review : null;

  return (
    <ConsolePage
      route="/govern/approvals"
      title={review ? review.capabilityId : "Review and decide"}
      description={
        review
          ? `Recorded plan ${review.planId} · ${review.risk} risk · ${review.reversibility} reversibility · Screen ${GOVERN_APPROVAL_DETAIL_IDS.screen}.`
          : `Review the exact action, record a decision, and follow its verified outcome. Screen ${GOVERN_APPROVAL_DETAIL_IDS.screen}.`
      }
      linkCurrent
      actions={
        <>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href={catalogDeepLink(GOVERN_APPROVAL_DETAIL_IDS.screen)}>Screen catalog</Link>
          </Button>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/govern/approvals">Back to approval queue</Link>
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {result.state === "ready" && review ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,22rem)] lg:items-start">
            <div className="space-y-4">
              <ApprovalReviewGlance
                planId={review.planId}
                risk={review.risk}
                preparedAt={review.createdAt}
              />
              <Panel
                title="Plan summary"
                description="Saved by Govern; the complete plan hash is checked before this summary is shown."
              >
                <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  <div>
                    <dt className={consoleFieldLabelClass}>Plan</dt>
                    <dd className={consoleFactMonoClass}>{review.planId}</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Tool capability</dt>
                    <dd className={consoleFactMonoClass}>{review.toolCapabilityId}</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Risk</dt>
                    <dd className={consoleFactValueClass}>
                      <PlatformBadge
                        variant={
                          review.risk === "high" || review.risk === "critical"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {review.risk}
                      </PlatformBadge>
                    </dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Reversibility</dt>
                    <dd className={consoleFactValueClass}>{review.reversibility}</dd>
                  </div>
                  <div>
                    <dt className={consoleFieldLabelClass}>Prepared</dt>
                    <dd className={consoleFactValueClass}>{formatAccessTime(review.createdAt)}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className={consoleFieldLabelClass}>Plan hash</dt>
                    <dd className={`${consoleFactMonoClass} break-all`}>{review.planHash}</dd>
                  </div>
                </dl>
              </Panel>

              <ApprovalAuthorityChain />

              <Panel
                title="Declared effects"
                description="These are the changes the plan proposes, not verified outcomes."
              >
                <AccessTable
                  headers={["Operation", "Target", "Description"]}
                  empty="This saved plan declares no effects."
                  rows={review.effects.map((effect, index) => ({
                    id: String(index),
                    cells: [
                      effect.operation,
                      `${effect.targetType}${effect.targetId ? ` · ${effect.targetId}` : ""}`,
                      effect.description,
                    ],
                  }))}
                />
              </Panel>
            </div>
            <aside className="space-y-4 lg:sticky lg:top-6">
              <ApprovalDecision
                key={`${boardScopeKey(viewer)}:${review.planId}:${review.planHash}`}
                scope={{ tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, userId: viewer.userId }}
                planId={review.planId}
                planHash={review.planHash}
              />
            </aside>
          </div>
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
