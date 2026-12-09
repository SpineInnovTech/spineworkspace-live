import { PlatformBadge } from "@spineworkspace/design-system/primitives";
import { consoleFieldLabelClass, consoleFactMonoClass, consoleFactValueClass } from "@/components/console/console-fields";
import { formatAccessTime } from "@/components/access/access-data";

/** Top-of-page facts aligned to SpinePlatform ApprovalGate reference (S233). */
export function ApprovalReviewGlance({
  planId,
  risk,
  preparedAt,
}: {
  planId: string;
  risk: string;
  preparedAt: string;
}) {
  const riskTone =
    risk === "high" || risk === "critical" ? "warning" : risk === "medium" ? "neutral" : "neutral";

  return (
    <div className="grid gap-3 sm:grid-cols-3" aria-label="Approval at a glance">
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className={consoleFieldLabelClass}>Plan</p>
        <p className={`mt-2 ${consoleFactMonoClass} break-all`}>{planId}</p>
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className={consoleFieldLabelClass}>Risk tier</p>
        <p className={`mt-2 ${consoleFactValueClass}`}>
          <PlatformBadge variant={riskTone}>{risk}</PlatformBadge>
        </p>
      </div>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <p className={consoleFieldLabelClass}>Prepared</p>
        <p className={`mt-2 ${consoleFactValueClass}`}>{formatAccessTime(preparedAt)}</p>
      </div>
    </div>
  );
}