import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Portfolio | IntegrateWise",
  description:
    "See how teams use IntegrateWise to connect their work, preserve context, and move faster.",
  alternates: { canonical: "/portfolio" },
};

const caseStudies = [
  {
    company: "SaaS Startup",
    industry: "B2B SaaS",
    headline: "From 8 disconnected tools to one connected workspace",
    description:
      "A growing SaaS company connected their CRM, support, billing, and communication tools into one IntegrateWise workspace. The team reduced context-switching by 60% and improved renewal rates by 25%.",
    metrics: [
      { label: "Context switching", value: "-60%" },
      { label: "Renewal rate", value: "+25%" },
      { label: "Time to first response", value: "-40%" },
    ],
  },
  {
    company: "Enterprise Team",
    industry: "Enterprise",
    headline: "Governing AI execution across 15 connected systems",
    description:
      "An enterprise team connected 15 systems through IntegrateWise's OneAuth. Every AI action goes through governance, and the team maintains full audit trails across all connected tools.",
    metrics: [
      { label: "Systems connected", value: "15" },
      { label: "Governance coverage", value: "100%" },
      { label: "Audit compliance", value: "Full" },
    ],
  },
  {
    company: "Agency",
    industry: "Professional Services",
    headline: "Client context preserved across every handoff",
    description:
      "A professional services agency uses IntegrateWise to maintain client context across team members, projects, and time. Nothing is lost when team members change or projects transition.",
    metrics: [
      { label: "Context preserved", value: "100%" },
      { label: "Handoff time", value: "-70%" },
      { label: "Client satisfaction", value: "+30%" },
    ],
  },
];

export default function PortfolioPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Portfolio", url: "https://integratewise.ai/portfolio" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Customer Stories
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              See how teams use IntegrateWise to connect their work, preserve
              context, and move faster.
            </p>
          </div>
        </section>

        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-6xl space-y-12">
            {caseStudies.map((study) => (
              <div
                key={study.company}
                className="p-8 rounded-xl border bg-card hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary">
                    {study.industry}
                  </span>
                </div>
                <h2 className="text-2xl font-semibold mb-2">{study.headline}</h2>
                <p className="text-muted-foreground mb-6">{study.description}</p>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {study.metrics.map((metric) => (
                    <div key={metric.label} className="text-center">
                      <p className="text-2xl font-bold text-primary">
                        {metric.value}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
                <button className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  Read full story
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
      <FinalCTA />
      <Footer />
    </>
  );
}
