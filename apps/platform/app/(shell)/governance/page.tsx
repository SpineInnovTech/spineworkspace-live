import { Banner, KPI, KPIGrid, PageHeader } from "@spineworkspace/design-system";
import { GovernanceQueue } from "@/components/governance/governance-queue";
import { proposals } from "@/lib/data";

export const metadata = {
  title: "Governance — SpineWorkspace Platform",
};

export default function GovernancePage() {
  const pending = proposals.filter((proposal) => proposal.state === "AWAIT_HUMAN_APPROVAL").length;
  const denied = proposals.filter((proposal) => proposal.state === "DENY").length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="Governance"
        description="Pre-proposal authority and post-proposal human approval for consequential action."
      />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 lg:px-6">
        <KPIGrid className="sm:grid-cols-3 lg:grid-cols-3">
          <KPI label="Awaiting approval" value={String(pending)} tone="warning" hint="Human decision required" />
          <KPI label="Denied at pre-gate" value={String(denied)} tone="danger" hint="Execution blocked" />
          <KPI label="Total proposals" value={String(proposals.length)} hint="Current projection" />
        </KPIGrid>
        <Banner variant="policy" title="Nothing executes without authority">
          Twin proposals remain recommendations until policy and human approval gates are satisfied.
        </Banner>
        <GovernanceQueue />
      </div>
    </div>
  );
}
