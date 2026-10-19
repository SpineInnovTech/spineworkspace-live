import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { FeatureGlyph } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";
import { SOLUTION_DOCS, SOLUTION_OVERVIEW } from "@/lib/solutions-and-resources";
import { lensOrigin, WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";

export const metadata: Metadata = {
  title: SOLUTION_OVERVIEW.seoTitle,
  description: SOLUTION_OVERVIEW.metaDescription,
};

const FEATURED = ["account-success", "business-operations", "revenue", "founders", "teams"] as const;
const TEAM_SOLUTIONS = [
  "finance",
  "procurement",
  "marketing",
  "product-engineering",
  "service-support",
  "it-administration",
  "personal-workspace",
  "technical-account-success",
  "knowledge-records",
  "people-legal",
] as const;

export default function SolutionsPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="solutions-title"
        eyebrow="Solutions"
        title={SOLUTION_OVERVIEW.title}
        lead={SOLUTION_OVERVIEW.lead}
        visualSlug="solutions"
        primary={{ label: "Start your workspace", href: SITE_LINKS.signup }}
        secondary={{ label: "See use cases", href: "/use-cases" }}
      />

      <section className="ws-content-section" aria-labelledby="outcomes-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="outcomes-title">Start with the outcome.</h2>
          </header>
          <div className="ws-solution-featured-grid">
            {FEATURED.map((slug, index) => {
              const solution = SOLUTION_DOCS[slug];
              if (!solution) return null;
              return (
                <a className={`ws-solution-featured ws-solution-featured-${index + 1}`} href={`/solutions/${slug}`} key={slug}>
                  <div className="ws-card-topline">
                    <FeatureGlyph label={solution.name} />
                    <span>Connected work</span>
                  </div>
                  <h3>{solution.name}</h3>
                  <p>{solution.metaDescription}</p>
                  <span className="ws-card-link">Explore <ArrowRight size={15} /></span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Workbench Directory & Dashboards by Domain */}
      <section className="ws-content-section ws-content-section-soft" aria-labelledby="workbench-directory-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>02</span>
            <div>
              <h2 id="workbench-directory-title">Live Workbench Directory: Governed Domain Projections</h2>
              <p className="text-sm text-gray-500 mt-1">
                Each domain projection presents an authentic operational workbench tailored to the department's authorized data, KPIs, and Twin actions.
              </p>
            </div>
          </header>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <a href="/solutions/account-success" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Account Success</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                Account Health &amp; Renewal Risk Register
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Connects Salesforce, Zendesk, and contract clauses. Tracks customer health scores, upcoming renewals, and Twin risk mitigation briefs.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Account Success Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>

            <a href="/solutions/technical-account-success" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Customer Engineering</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                SLA Compliance &amp; Incident Bridges
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Connects Datadog APM, PagerDuty, and Jira. Monitors SLA compliance, P1/P2 alert timelines, and generates verified engineering post-mortems.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Technical Success Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>

            <a href="/solutions/revenue" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Revenue Operations</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                Pipeline Forecast &amp; Lifecycle Handoffs
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Connects HubSpot, Salesforce, and DocuSign. Bridges deal stages to onboarding checklists and reconciles quota attainment.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Revenue Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>

            <a href="/solutions/business-operations" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Business Operations</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                Sync Streams &amp; Policy Exceptions
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Connects ERP, task queues, and messaging. Observes cross-system dependencies, process velocity, and routes dual-approval exceptions.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Operations Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>

            <a href="/solutions/finance" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Finance &amp; Billing</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                Invoices &amp; Contract Obligations
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Connects QuickBooks, Stripe, and Ironclad. Reconciles invoice milestones against delivery telemetry before releasing payment authorization.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Finance Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>

            <a href="/solutions/founders" className="p-5 rounded-xl border border-[#D8E5F0] bg-white hover:border-[#0070DC] transition-all shadow-xs group block">
              <div className="flex items-center justify-between text-xs text-[#0070DC] font-semibold mb-2">
                <span>Founders &amp; Leadership</span>
                <span className="text-[10px] font-mono bg-blue-50 px-2 py-0.5 rounded-full">Live Projection</span>
              </div>
              <h3 className="text-base font-bold text-[#002B64] group-hover:text-[#0070DC] transition-colors">
                Objectives, Blockers &amp; Runway
              </h3>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Synthesizes company objectives, cross-department priority blockers, and runway metrics with traceable source evidence.
              </p>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-[#0070DC]">
                <span>Open Leadership Workbench</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          </div>

          {/* External Walkthrough Shell Demo link */}
          <div className="mt-8 p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#0070DC]">Interactive Native Shell Walkthrough</p>
              <p className="text-sm font-semibold text-[#002B64] mt-0.5">
                Watch a 26-second recording of Spine Workbench resolving an account escalation across hosts.
              </p>
            </div>
            <a
              href="/product/workbench#workbench-recording"
              className="px-4 py-2 rounded-lg bg-[#0070DC] hover:bg-[#005bb5] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              Watch 26s Shell Walkthrough Demo <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      <section className="ws-content-section" aria-labelledby="teams-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>03</span>
            <h2 id="teams-title">Go deeper by team.</h2>
          </header>
          <nav className="ws-solution-link-grid" aria-label="Team solutions">
            {TEAM_SOLUTIONS.map((slug) => {
              const solution = SOLUTION_DOCS[slug];
              if (!solution) return null;
              return (
                <a href={`/solutions/${slug}`} key={slug}>
                  <FeatureGlyph label={solution.name} />
                  <span>{solution.name}</span>
                  <ArrowRight size={15} />
                </a>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="ws-home-section ws-lens-strip" aria-labelledby="lens-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">Work lenses</p>
            <h2 id="lens-title">Enter through your responsibility.</h2>
          </div>
          <p>Same workspace. Same tenant. Each lens changes the starting view.</p>
        </div>
        <nav className="ws-lens-links" aria-label="Workspace lenses">
          {WORKSPACE_LENS_DOORS.map((lens) => (
            <a href={lensOrigin(lens.hostLabel)} key={lens.hostLabel}>
              {lens.title} <ArrowRight size={13} />
            </a>
          ))}
        </nav>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
