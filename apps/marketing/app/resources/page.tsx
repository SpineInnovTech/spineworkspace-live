import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";

export const metadata: Metadata = {
  title: "Resources | IntegrateWise",
  description: "Guides, playbooks, and reference architecture for the Spine platform.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: "Resources | IntegrateWise",
    description: "Guides, playbooks, and reference architecture for the Spine platform.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <Header />
      <main id="main">
        <section className="py-24 md:py-32 px-6 md:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">
              Resources
            </h1>
            <p className="text-xl text-white/60 mb-12">
              Guides, playbooks, and reference architecture for the Spine platform.
            </p>
          </div>
          <div className="mx-auto max-w-3xl space-y-6">
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <span className="text-sm font-medium text-primary mb-2 text-white/40 block">
                Playbook
              </span>
              <h2 className="text-2xl font-bold text-white mb-3">Spine Implementation Guide</h2>
              <p className="text-white/60 mb-4">
                Step-by-step guide to deploying the Spine architecture in your organization.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Download PDF <span>→</span>
              </a>
            </article>
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <span className="text-sm font-medium text-primary mb-2 text-white/40 block">
                Reference
              </span>
              <h2 className="text-2xl font-bold text-white mb-3">Canonical Schema Reference</h2>
              <p className="text-white/60 mb-4">
                Complete 23-table Spine schema with field definitions and relationships.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                View Schema <span>→</span>
              </a>
            </article>
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <span className="text-sm font-medium text-primary mb-2 text-white/40 block">
                Guide
              </span>
              <h2 className="text-2xl font-bold text-white mb-3">Governance & Approval Topology</h2>
              <p className="text-white/60 mb-4">
                Configuring human-in-the-loop approval flows by role and risk threshold.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Read Guide <span>→</span>
              </a>
            </article>
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <span className="text-sm font-medium text-primary mb-2 text-white/40 block">
                Architecture
              </span>
              <h2 className="text-2xl font-bold text-white mb-3">Twin Per-Object Activation</h2>
              <p className="text-white/60 mb-4">
                How the Twin assembles full context on every click — records, docs, evidence.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Deep Dive <span>→</span>
              </a>
            </article>
          </div>
        </section>
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
