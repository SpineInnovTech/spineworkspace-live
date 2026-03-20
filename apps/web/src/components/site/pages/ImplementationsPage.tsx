import { Briefcase, Cable, LayoutTemplate, ShieldCheck } from "lucide-react";
import { ListCard, PrimaryLinkButton, SectionHeading, SiteContainer } from "../SitePrimitives";

export function ImplementationsPage() {
  return (
    <div className="bg-page-surface-grey py-14 lg:py-18">
      <SiteContainer>
        <SectionHeading
          eyebrow="Implementations"
          title="White-glove setup for teams designing a serious Spine and governed AI workflow."
          description="For multi-tool, multi-business-unit teams that want help shaping their data model, routing flows correctly, and rolling out the workspace with governance in place."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <ListCard
            title="Who it’s for"
            description="Best fit when the operating model needs thoughtful design, not just a quick signup."
            items={[
              "Multi-tool B2B teams with CRM, support, docs, chat, and AI workflows",
              "Teams rolling out across Customer Success, Sales, RevOps, or multiple business units",
              "Companies that need approvals, policies, and write-back governance from day one",
            ]}
          />
          <ListCard
            title="What we help with"
            description="We design the operating shape, not just the connections."
            items={[
              "Connector and flow architecture",
              "Schema and Spine design",
              "Governance policy setup",
              "Workspace shape for each department",
            ]}
          />
          <ListCard
            title="Expected outcome"
            description="A workspace people can actually run work inside."
            items={[
              "Clear SSOT and entity model",
              "Useful signals and briefs grounded in context",
              "Approval-controlled automation pathways",
              "Rollout plan by team and priority",
            ]}
          />
        </div>

        <section className="mt-10 rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              [Briefcase, "1. Discovery", "Map the current tools, workflows, departments, and bottlenecks. Identify where truth, context, and decisions currently break apart."],
              [LayoutTemplate, "2. Design", "Define the Spine structure, route flows A/B/C correctly, shape role-based workspaces, and set approval and governance policies."],
              [Cable, "3. Rollout", "Connect tools, stand up the workspace, validate the signal loop, and help the team reach useful adoption."],
            ].map(([Icon, title, copy]) => (
              <div key={title as string} className="rounded-3xl bg-page-surface-hover p-6">
                <div className="inline-flex rounded-2xl bg-page-primary/10 p-3 text-page-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-5 text-lg font-semibold text-page-navy-dark">{title as string}</p>
                <p className="mt-2 text-sm leading-6 text-page-slate">{copy as string}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[32px] bg-page-navy-dark p-8 text-white lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="inline-flex rounded-2xl bg-white/10 p-3">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-3xl font-bold tracking-tight">
                Need help designing the first real implementation path
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">
                We can work from discovery into design and rollout so the Spine, signals,
                governance, and approval flow are all useful from the start instead of becoming
                another disconnected system.
              </p>
            </div>
            <PrimaryLinkButton to="/contact">Talk to our team</PrimaryLinkButton>
          </div>
        </section>
      </SiteContainer>
    </div>
  );
}
