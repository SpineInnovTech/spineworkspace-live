import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";

export const metadata: Metadata = {
  title: "Changelog | IntegrateWise",
  description:
    "Latest updates, features, and improvements to the IntegrateWise platform.",
  alternates: { canonical: "/changelog" },
};

const changelogEntries = [
  {
    date: "August 2026",
    version: "v2.0",
    title: "Self-Organizing Workspace",
    changes: [
      "Subdomain-based routing for 18 department projections",
      "Migrated 285 donor views from iw-spine-network-mcp",
      "Five-Zone Workbench Shell (Header, Pulse Bar, Work Surface, OODA Bar, Twin Panel)",
      "Table/Board/Calendar/Canvas/Agents/Workflows view modes",
      "One Auth tagline alignment across marketing",
      "Forest Paper design system implementation",
    ],
  },
  {
    date: "July 2026",
    version: "v1.5",
    title: "Platform Foundation",
    changes: [
      "Gateway runtime refactor — routes through D1 Spine cache",
      "Projection registry with 18 department manifests",
      "Hostname-based routing via middleware",
      "Context-fetch worker for linked views",
      "Canonical SaaS record envelope",
      "Tenant lifecycle schema v1.1",
    ],
  },
  {
    date: "June 2026",
    version: "v1.0",
    title: "Initial Release",
    changes: [
      "OneAuth identity and connector projections",
      "Adaptive Spine with 7 canonical entity types",
      "19 public MCP tools",
      "Capability Fabric with 55+ registered capabilities",
      "Governance and approval pipeline",
      "Twin silent participant mode",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Changelog", url: "https://integratewise.ai/changelog" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-4">
              Changelog
            </h1>
            <p className="text-lg text-muted-foreground mb-12">
              What&apos;s new in IntegrateWise
            </p>

            <div className="space-y-12">
              {changelogEntries.map((entry) => (
                <div key={entry.version} className="relative pl-8 border-l-2 border-primary/20">
                  <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-primary" />
                  <div className="mb-2">
                    <span className="text-sm font-mono text-primary">
                      {entry.version}
                    </span>
                    <span className="text-sm text-muted-foreground ml-3">
                      {entry.date}
                    </span>
                  </div>
                  <h2 className="text-2xl font-semibold mb-4">{entry.title}</h2>
                  <ul className="space-y-2">
                    {entry.changes.map((change) => (
                      <li
                        key={change}
                        className="text-muted-foreground flex items-start gap-2"
                      >
                        <span className="text-primary mt-1">•</span>
                        {change}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <FinalCTA />
      <Footer />
    </>
  );
}
