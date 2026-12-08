import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { ApprovalQueuePanel, type ApprovalQueueView } from "@spineworkspace/governance-ui";
import { ConsolePage } from "@/components/console/module-page";
import { readApprovalQueue } from "@/lib/server/console/approvals";
import { GOVERN_APPROVAL_INBOX_IDS } from "@/lib/govern-console-ids";
import { twinHomeHref } from "@/lib/console-navigation";
import { getViewer } from "@/lib/server/viewer";

export default async function ApprovalsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  // Govern serves the workspace queue to owners and admins only, so a member is told so rather than sent to a 404
  // (ADR-2026-12-02-01 decision 6 grants members read access; the Gateway does not yet).
  const queue: ApprovalQueueView =
    viewer.profile === "admin" ? await readApprovalQueue(viewer) : { state: "restricted" };
  return (
    <ConsolePage
      route="/govern/approvals"
      title="Approvals & Execution Control"
      description="Human approvals over immutable execution plans, independent Hermes provider readback, and tamper-evident Fortress audit trails."
      actions={
        <>
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/integrate">Open Integration Manager</Link>
          </Button>
        </>
      }
    >
      <div data-uxpilot-frame="PLT-GOV-001" className="space-y-4">
        <ApprovalQueuePanel
          queue={queue}
          reviewHref={(planId) => `/govern/approvals/${encodeURIComponent(planId)}`}
          workHref={(work) => twinHomeHref({ ...work })}
          renderLink={({ href, children }) => (
            <Link href={href} prefetch={false}>
              {children}
            </Link>
          )}
        />
      </div>
    </ConsolePage>
  );
}
