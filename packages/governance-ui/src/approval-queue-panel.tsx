import type { ReactElement, ReactNode } from "react";
import {
  APPROVAL_QUEUE_LIMIT,
  type ApprovalQueueEntry,
  type ApprovalQueueResult,
  type ApprovalQueueWorkReference,
} from "@spineworkspace/contracts";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";

/**
 * What the host read, plus `restricted`: the viewer's role may not read the queue, so the host did not ask.
 * Govern serves the workspace queue to owners and admins only (Gateway `GET /api/v1/govern/approvals`).
 */
export type ApprovalQueueView = ApprovalQueueResult | { state: "restricted" };

export interface ApprovalQueuePanelProps {
  queue: ApprovalQueueView;
  /** Where the host reviews and decides one workspace plan. */
  reviewHref: (planId: string) => string;
  /** Where a personal HubSpot approval continues (its Workbench Twin); `null` or absent when the host has none. */
  workHref?: (work: ApprovalQueueWorkReference) => string | null;
  /** The host's in-app link, for example a framework router link: one element, since it fills `Button asChild`. Defaults to a plain anchor. */
  renderLink?: (link: { href: string; children: ReactNode }) => ReactElement;
  /** Defaults to a medium date and short time in UTC. */
  formatTime?: (iso: string) => string;
}

const HEADERS = ["Request", "Plan", "Requested", "Expires", "Review"] as const;

function formatUtc(value: string): string {
  if (!Number.isFinite(Date.parse(value))) return "Unreported";
  return `${new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value))} UTC`;
}

function anchor({ href, children }: { href: string; children: ReactNode }): ReactElement {
  return <a href={href}>{children}</a>;
}

/** The workspace approval queue for any customer application, in that application's own scope. */
export function ApprovalQueuePanel({
  queue,
  reviewHref,
  workHref,
  renderLink = anchor,
  formatTime = formatUtc,
}: ApprovalQueuePanelProps) {
  switch (queue.state) {
    case "restricted":
      return (
        <Banner title="Owners and admins review this queue">
          Govern shows a workspace&apos;s pending plans to organization owners and admins. Ask one
          of them to review a plan that needs approval.
        </Banner>
      );
    case "denied":
      return (
        <Banner variant="warning" title="Approval queue access denied">
          Your current session cannot read this workspace queue.
        </Banner>
      );
    case "unbound":
      return (
        <Banner title="Approval queue is unavailable">
          Gateway ingress is required to reach Govern.
        </Banner>
      );
    case "unavailable":
      return (
        <Banner variant="warning" title="Approval queue could not be loaded">
          Refresh to check Govern again.
        </Banner>
      );
  }

  function review(row: ApprovalQueueEntry): ReactNode {
    if (row.kind === "workspace") {
      return (
        <Button asChild variant="link" className="h-auto px-0">
          {renderLink({
            href: reviewHref(row.planId),
            children: `Review and decide · ${row.risk} risk`,
          })}
        </Button>
      );
    }
    const href = row.work && workHref ? workHref(row.work) : null;
    if (!href) return "Review restricted to the grant owner";
    return (
      <Button asChild variant="link" className="h-auto px-0">
        <a href={href}>Open Twin in the Workbench</a>
      </Button>
    );
  }

  return (
    <Panel
      title="Workspace approval queue"
      description="Review complete action inputs, approve or reject an exact plan, and follow its execution receipt."
    >
      {queue.approvals.length === 0 ? (
        <p className="text-sm leading-6 text-muted-foreground">
          Govern returned no unexpired plans requiring approval without a dispatch record.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <CoreTable>
            <CoreTableHeader>
              <CoreTableRow>
                {HEADERS.map((header) => (
                  <CoreTableHead key={header} scope="col">
                    {header}
                  </CoreTableHead>
                ))}
              </CoreTableRow>
            </CoreTableHeader>
            <CoreTableBody>
              {queue.approvals.map((row, index) => (
                <CoreTableRow
                  key={row.kind === "workspace" ? `${row.planId}-${index}` : `personal-${index}`}
                >
                  <CoreTableCell>
                    {row.kind === "workspace" ? row.capabilityId : "Personal HubSpot update"}
                  </CoreTableCell>
                  <CoreTableCell>
                    {row.kind === "workspace" ? (
                      <code>{row.planId}</code>
                    ) : (
                      <PlatformBadge variant="neutral">Restricted</PlatformBadge>
                    )}
                  </CoreTableCell>
                  <CoreTableCell>{formatTime(row.issuedAt)}</CoreTableCell>
                  <CoreTableCell>{formatTime(row.expiresAt)}</CoreTableCell>
                  <CoreTableCell>{review(row)}</CoreTableCell>
                </CoreTableRow>
              ))}
            </CoreTableBody>
          </CoreTable>
        </div>
      )}
      {queue.truncated ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Showing the newest {APPROVAL_QUEUE_LIMIT} matching plans.
        </p>
      ) : null}
    </Panel>
  );
}
