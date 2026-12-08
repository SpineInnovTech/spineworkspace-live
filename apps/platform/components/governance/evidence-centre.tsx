import Link from "next/link";
import type { GovernanceConsoleEvidence } from "@spineworkspace/contracts";
import { Banner, Button, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { AccessTable, formatAccessTime } from "@/components/access/access-data";
import { ConsolePage } from "@/components/console/module-page";
import type { GovernanceConsoleRead } from "@/lib/governance-console";

/** Missing compliance bindings. These are frontend requirements, not published operations.
 * The index owner must authorize each evidence item for the verified session and return the
 * applied filters. Retention and verification come from owner records, never from telemetry.
 */
export type EvidenceIndexBinding = {
  state: "unbound";
  filters: { policyId?: string; correlationId?: string; window?: { from: string; to: string } };
  requiredReadback: {
    scope: GovernanceConsoleEvidence["scope"];
    snapshotId: string;
    appliedFilters: EvidenceIndexBinding["filters"];
    nextCursor: string | null;
    items: readonly {
      id: string;
      controlRef: string;
      source: string;
      observedAt: string | null;
      retention: { locked: boolean; until: string | null } | null;
      verification: "verified" | "unverified" | "unreported";
    }[];
  };
};

/** The owner must reauthorize the snapshot and download and audit the export. An on-screen
 * receipt sample is not a valid snapshot, and a queued export is not a downloadable artifact.
 */
export type EvidenceExportBinding = {
  state: "unbound";
  input: { snapshotId: string; format: "bundle" | "json" | "csv" };
  requiredReadback:
    | { state: "queued"; jobId: string }
    | { state: "ready"; artifactReference: string; auditReference: string; expiresAt: string };
};

const receiptStatus = {
  denied: "Your current session is not authorized to read execution receipts.",
  unbound: "The Governance execution source is not connected in this environment.",
  unavailable:
    "The Governance execution source could not return valid receipts. Try reloading this page.",
} as const;

const linkClass = "text-sm font-medium text-link underline-offset-4 hover:underline";

export function EvidenceCentre({ executions }: { executions: GovernanceConsoleRead }) {
  return (
    <ConsolePage
      route="/govern/evidence"
      title="Compliance & Evidence Centre"
      description="Review recorded verification receipts and find the controls and audit records they relate to. Health and telemetry stay separate."
      binding="contract"
    >
      <div data-uxpilot-frame="PLT-EVD-001" className="grid grid-cols-1 gap-4">
        <nav
          aria-label="Evidence Centre sections"
          className="flex flex-wrap gap-x-5 gap-y-2 border-b border-border pb-3"
        >
          <a href="#evidence-index" className={linkClass}>
            Evidence index
          </a>
          <a href="#verification-receipts" className={linkClass}>
            Verification receipts
          </a>
          <a href="#evidence-exports" className={linkClass}>
            Exports
          </a>
        </nav>

        <div id="evidence-index" className="scroll-mt-4">
          <Panel
            title="Evidence index"
            description="Compliance evidence by control, policy, correlation and time window."
          >
            <Banner title="Compliance index not connected">
              Evidence for access, execution, reconciliation and deletion is not yet available as a
              single authorized index. Retention and lock status are not reported here.
            </Banner>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/govern/policies" prefetch={false} className={linkClass}>
                View governance policies
              </Link>
              <Link href="/govern/audit" prefetch={false} className={linkClass}>
                Open decision and execution audit
              </Link>
            </div>
          </Panel>
        </div>

        <div id="verification-receipts" className="scroll-mt-4">
          <Panel
            title="Verification receipts"
            description="Execution receipts from the Governance ledger. A receipt alone does not prove independent readback."
          >
            {executions.state === "ready" ? (
              <div className="grid grid-cols-1 gap-3">
                <p className="text-sm leading-6 text-muted-foreground">
                  Read at {formatAccessTime(executions.data.asOf)}.{" "}
                  {executions.data.truncated
                    ? "The owner limited this read to the newest execution plans. Older records are not included."
                    : "Only receipts attached to execution plans returned by the owner are shown."}
                </p>
                <AccessTable
                  headers={[
                    "Receipt",
                    "Correlation",
                    "Policy snapshot",
                    "Verification",
                    "Receipt time",
                  ]}
                  rows={executions.data.rows.flatMap((row) => {
                    const receipt = row.outcome.execution?.receipt;
                    if (!receipt) return [];
                    return [
                      {
                        id: row.planId,
                        cells: [
                          <Link
                            key="receipt"
                            href={`/govern/approvals/${encodeURIComponent(row.planId)}`}
                            prefetch={false}
                            className={`${linkClass} break-all`}
                          >
                            {receipt.id}
                          </Link>,
                          <span key="correlation" className="break-all font-mono">
                            {row.correlationId}
                          </span>,
                          <span key="policy" className="break-all font-mono">
                            {row.policySnapshotId}
                          </span>,
                          <div key="verification" className="space-y-1">
                            <PlatformBadge variant={receipt.verified ? "success" : "neutral"}>
                              {receipt.verified
                                ? "Independently verified"
                                : "Not independently verified"}
                            </PlatformBadge>
                            <p className="text-sm text-muted-foreground">
                              {receipt.state.replaceAll("_", " ")}
                            </p>
                          </div>,
                          <time dateTime={receipt.reconciled_at}>
                            {formatAccessTime(receipt.reconciled_at)}
                          </time>,
                        ],
                      },
                    ];
                  })}
                  empty="No receipts were returned for the execution plans in this read."
                />
              </div>
            ) : (
              <Banner variant="warning" title={receiptStatus[executions.state]} />
            )}
            <Link
              href="/govern/executions"
              prefetch={false}
              className={`mt-3 inline-block ${linkClass}`}
            >
              View executions and readback
            </Link>
          </Panel>
        </div>

        <div id="evidence-exports" className="scroll-mt-4">
          <Panel title="Evidence exports">
            <p id="evidence-export-status" className="text-sm leading-6 text-muted-foreground">
              Exports are unavailable until an authorized export service can issue an audited
              artifact. The receipt list is not a compliance bundle.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(["Export Evidence Bundle", "Export JSON", "Export CSV"] as const).map((label) => (
                <Button
                  key={label}
                  type="button"
                  variant="outline"
                  disabled
                  aria-describedby="evidence-export-status"
                >
                  {label}
                </Button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </ConsolePage>
  );
}
