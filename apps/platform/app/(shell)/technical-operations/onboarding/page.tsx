import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";

export const dynamic = "force-dynamic";

export default function TAMOnboardingPage() {
  return (
    <ConsolePage
      route="/technical-operations/onboarding"
      title="TAM Onboarding"
      description="Technical onboarding plans, implementation tracking, milestone management"
    >
      <Banner variant="info" title="TAM Onboarding — Contract Pending">
        This page requires the <code>tam-onboarding</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <Panel title="Onboarding Pipeline" description="Technical onboarding pipeline with milestones and resource allocation">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="border rounded-lg p-4">
              <h4 className="font-medium">Planning</h4>
              <p className="text-sm text-muted-foreground">Requirements gathering, technical scoping</p>
            </div>
            <div className="border rounded-lg p-4">
              <h4 className="font-medium">Implementation</h4>
              <p className="text-sm text-muted-foreground">Configuration, integration, testing</p>
            </div>
            <div className="border rounded-lg p-4">
              <h4 className="font-medium">Go-Live</h4>
              <p className="text-sm text-muted-foreground">Validation, handoff, documentation</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Milestones: Requirements signed → Config complete → UAT passed → Go-live approved</p>
        </div>
      </Panel>
    </ConsolePage>
  );
}