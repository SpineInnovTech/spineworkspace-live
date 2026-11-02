import { LayoutDashboard } from "lucide-react";
import { WorkbenchCaptureGallery } from "@/components/workbench/workbench-capture-gallery";
import { getDomainDemoCaptures } from "@/lib/demo-capture-manifest";
import { LAUNCH_WORKBENCH_CAPTURES } from "@/lib/launch-workbench-captures";
import { solutionDomainBento, type SolutionDomain } from "@/lib/solution-domain-views";

export type { SolutionDomain };

/** Exact-domain captures where reviewed; the real view catalog everywhere. */
export function SolutionWorkbenchPreview({ domain, comingSoon = false }: { domain: SolutionDomain; comingSoon?: boolean }) {
  const captures = comingSoon ? [] : domain === "account-success" ? LAUNCH_WORKBENCH_CAPTURES : getDomainDemoCaptures(domain).filter((capture) => capture.status === "ready");
  const { tiles, remaining } = solutionDomainBento(domain);
  return (
    <div className="min-w-0 space-y-5 text-[#122d4c]" aria-label="Workbench views for this team">
      {captures.length ? <WorkbenchCaptureGallery captures={captures} /> : null}
      <ul
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        aria-label={comingSoon ? "Planned workbench views" : "Included workbench views"}
      >
        {tiles.map((tile) => (
          <li
            key={tile.label}
            className="flex min-h-20 items-center gap-3 rounded-xl border border-[#e1e9f2] bg-[#f8fbff] px-4 py-3"
          >
            <LayoutDashboard className="size-5 shrink-0 text-[#006fe8]" aria-hidden />
            <span className="text-sm font-medium">{tile.label}</span>
          </li>
        ))}
        {remaining > 0 ? (
          <li className="flex min-h-20 items-center rounded-xl border border-dashed border-[#c5d8ec] px-4 py-3 text-sm text-[#526479]">
            +{remaining} more views
          </li>
        ) : null}
      </ul>
    </div>
  );
}
