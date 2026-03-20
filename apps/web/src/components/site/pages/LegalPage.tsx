import { ShieldCheck } from "lucide-react";
import { useParams } from "react-router";
import { SectionHeading, SiteContainer } from "../SitePrimitives";

const LEGAL_COPY: Record<
  string,
  { title: string; description: string; sections: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: "Privacy and data handling",
    description:
      "IntegrateWise is built around tenant isolation, governed AI, and approval-first execution. Privacy is part of the product model, not an afterthought.",
    sections: [
      {
        heading: "Data ownership",
        body: "Customer data remains customer-owned. IntegrateWise connects systems, shapes the Spine, and uses that context to provide governed intelligence without changing ownership of the underlying records.",
      },
      {
        heading: "Access and tenancy",
        body: "Workspace access is tenant-scoped and role-aware. Approval checkpoints and governed execution are designed to limit unintended action across connected systems.",
      },
      {
        heading: "Operational context",
        body: "Structured truth, contextual knowledge, and AI-originated content follow different flow paths so that sensitivity, trust, and write-back behavior remain controlled.",
      },
    ],
  },
  terms: {
    title: "Terms and platform use",
    description:
      "These summary terms describe how IntegrateWise is intended to be used while the full legal terms continue to evolve with the platform.",
    sections: [
      {
        heading: "Workspace usage",
        body: "Customers are responsible for lawful use of connected data sources, connector credentials, and approval workflows configured in their workspace.",
      },
      {
        heading: "Governed execution",
        body: "IntegrateWise is designed so AI proposals are reviewed and approved before execution. Customers remain responsible for the policies and approvals configured in their tenant.",
      },
      {
        heading: "Implementation support",
        body: "Where white-glove implementation or rollout services are provided, scope, deliverables, and timelines are governed by the commercial agreement in place with the customer.",
      },
    ],
  },
  security: {
    title: "Security overview",
    description:
      "IntegrateWise is built for governed intelligence across multiple connected systems, so security focuses on isolation, controlled access, and auditable action.",
    sections: [
      {
        heading: "Approval-first model",
        body: "External actions are intended to move through approval gates. This keeps execution reviewable and helps reduce uncontrolled automation risk.",
      },
      {
        heading: "Gateway and service boundaries",
        body: "The product uses routed service boundaries so public traffic, authenticated workspace access, connector operations, and downstream flows are separated cleanly.",
      },
      {
        heading: "Auditability",
        body: "Signals, proposals, approvals, and downstream actions are designed to remain explainable and inspectable through the workspace and supporting services.",
      },
    ],
  },
};

export function LegalPage() {
  const { doc = "privacy" } = useParams();
  const content = LEGAL_COPY[doc] ?? LEGAL_COPY.privacy;

  return (
    <div className="bg-page-surface-grey py-14 lg:py-18">
      <SiteContainer>
        <div className="rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
          <SectionHeading eyebrow="Legal" title={content.title} description={content.description} />
          <div className="mt-10 grid gap-6">
            {content.sections.map((section) => (
              <div key={section.heading} className="rounded-3xl bg-page-surface-hover p-6">
                <div className="inline-flex rounded-2xl bg-page-primary/10 p-3 text-page-primary">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <p className="mt-5 text-lg font-semibold text-page-navy-dark">{section.heading}</p>
                <p className="mt-2 text-sm leading-6 text-page-slate">{section.body}</p>
              </div>
            ))}
          </div>
        </div>
      </SiteContainer>
    </div>
  );
}
