import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner, Button, consoleFieldLabelClass, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleFactValueClass } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { getViewer } from "@/lib/server/viewer";
import { readApprovalReview } from "@/lib/server/console/approval-review";
import { ApprovalDecision } from "@/components/approvals/approval-decision";
import { boardScopeKey } from "@/lib/board-scope";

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
      title="Review and decide"
      description="Review the exact action, record a decision, and follow its verified outcome."
      linkCurrent
      actions={
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/govern/approvals">Back to approval queue</Link>
        </Button>
      }
    >
      <div className="space-y-4">
        {result.state === "ready" ? (
          <>
            <Panel
              title={result.review.capabilityId}
              description="Saved by Govern; the complete plan hash is checked before this summary is shown."
            >
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className={consoleFieldLabelClass}>Plan</dt>
                  <dd className={consoleFactMonoClass}>{result.review.planId}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Tool capability</dt>
                  <dd className={consoleFactMonoClass}>{result.review.toolCapabilityId}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Risk</dt>
                  <dd className={consoleFactValueClass}>
                    <PlatformBadge variant="neutral">{result.review.risk}</PlatformBadge>
                  </dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Reversibility</dt>
                  <dd className={consoleFactValueClass}>{result.review.reversibility}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Prepared</dt>
                  <dd className={consoleFactValueClass}>{formatAccessTime(result.review.createdAt)}</dd>
                </div>
                <div>
                  <dt className={consoleFieldLabelClass}>Plan hash</dt>
                  <dd className={consoleFactMonoClass}>{result.review.planHash}</dd>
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
            <ApprovalDecision key={`${boardScopeKey(viewer)}:${result.review.planId}:${result.review.planHash}`}
              scope={{ tenantId: viewer.tenantId, workspaceId: viewer.workspaceId, userId: viewer.userId }}
              planId={result.review.planId} planHash={result.review.planHash} />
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
