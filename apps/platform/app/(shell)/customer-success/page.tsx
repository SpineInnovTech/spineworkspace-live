import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";
import { Panel, Banner, Button, Link } from "@spineworkspace/design-system/primitives";

export const dynamic = "force-dynamic";

export default async function CustomerSuccessLandingPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/customer-success"
      title="Customer Success"
      description="Account health, adoption, renewals, and technical account management."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <a href="/customer-success/accounts">
          <Panel title="Account Success" description="Account 360, health scores, adoption, renewals, risks" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Account 360 with Entity360 projection</p>
              <p className="text-sm text-muted-foreground">Health scores, adoption analytics, renewal timeline</p>
              <p className="text-sm text-muted-foreground">Risk & escalation management</p>
              <p className="text-sm text-muted-foreground">Twin proposals for account actions</p>
            </div>
          </Panel>
        </a>
        <a href="/customer-success/tam">
          <Panel title="Technical Account Management" description="Technical onboarding, implementation tracking, escalation management" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Technical onboarding plans & milestones</p>
              <p className="text-sm text-muted-foreground">Escalation management & SLA tracking</p>
              <p className="text-sm text-muted-foreground">Implementation tracking & resource allocation</p>
            </div>
          </Panel>
        </a>
        <a href="/customer-success/health">
          <Panel title="Health Scores & Adoption" description="Product adoption, usage analytics, health scoring" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Health score trends & thresholds</p>
              <p className="text-sm text-muted-foreground">Product adoption analytics</p>
              <p className="text-sm text-muted-foreground">Usage patterns & feature adoption</p>
            </div>
          </Panel>
        </a>
        <a href="/customer-success/renewals">
          <Panel title="Renewals & Expansion" description="Renewal pipeline, expansion opportunities, churn risk" className="h-full hover:border-primary transition-colors cursor-pointer">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Renewal pipeline with stages</p>
              <p className="text-sm text-muted-foreground">Expansion opportunity tracking</p>
              <p className="text-sm text-muted-foreground">Churn risk scoring & alerts</p>
            </div>
          </Panel>
        </a>
      </div>
    </ConsolePage>
  );
}