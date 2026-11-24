import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function TAMWorkbenchPage() {
  return (
    <ConsolePage
      route="/customer-success/tam"
      title="Technical Account Management"
      description="Technical onboarding, implementation tracking, escalation management"
    >
      <Banner variant="info" title="TAM Workbench — Contract Pending">
        This workbench requires the <code>tam-workbench</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Link href="/technical-operations/onboarding">
          <Panel title="TAM Onboarding" description="Technical onboarding plans, implementation tracking, milestone management" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Onboarding pipeline with milestones</p>
              <p className="text-sm text-muted-foreground">Resource allocation & team assignment</p>
              <p className="text-sm text-muted-foreground">Technical requirements tracking</p>
            </div>
          </Panel>
        </Link>
        <Link href="/technical-operations/escalations">
          <Panel title="TAM Escalations" description="Technical escalation management, SLA tracking, resolution tracking" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Escalation board with SLA tracking</p>
              <p className="text-sm text-muted-foreground">Resolution time analytics</p>
              <p className="text-sm text-muted-foreground">Root cause analysis templates</p>
            </div>
          </Panel>
        </Link>
        <Link href="/technical-operations/implementation">
          <Panel title="Implementation Tracking" description="Technical implementation milestones, resource allocation, timeline tracking" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Implementation milestones & timeline</p>
              <p className="text-sm text-muted-foreground">Resource allocation & capacity planning</p>
              <p className="text-sm text-muted-foreground">Technical debt & risk tracking</p>
            </div>
          </Panel>
        </Link>
      </div>
    </ConsolePage>
  );
}