import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import type { SolutionDomain } from "@/lib/solution-domain-views";
export type { SolutionDomain };
export function SolutionWorkbenchPreview({ domain }: { domain: SolutionDomain }) { return <WorkbenchHeroPreview views={[domain]} />; }
