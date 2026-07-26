import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";

export const metadata: Metadata = {
  title: "Blog | IntegrateWise",
  description: "Insights on operational continuity, AI governance, and the Spine architecture.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog | IntegrateWise",
    description: "Insights on operational continuity, AI governance, and the Spine architecture.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "IntegrateWise" }],
  },
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-dark-section">
      <Header />
      <main id="main">
        <section className="py-24 md:py-32 px-6 md:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">Blog</h1>
            <p className="text-xl text-white/60 mb-12">
              Insights on operational continuity, AI governance, and the Spine architecture.
            </p>
          </div>
          <div className="mx-auto max-w-3xl space-y-8">
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <time className="text-sm font-medium text-primary mb-2 text-white/40 block">
                January 2025
              </time>
              <h2 className="text-2xl font-bold text-white mb-3">
                The Spine Architecture: Why We Built It
              </h2>
              <p className="text-white/60 mb-4">
                How a canonical record layer survives vendor changes and compounds knowledge daily.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Read more <span>→</span>
              </a>
            </article>
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <time className="text-sm font-medium text-primary block mb-2">December 2024</time>
              <h2 className="text-2xl font-bold text-white mb-3">AI That Cannot Act Without You</h2>
              <p className="text-white/60 mb-4">
                The governance layer that makes AI a proposer, never an executor.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Read more <span>→</span>
              </a>
            </article>
            <article className="p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12] transition-colors">
              <time className="text-sm font-medium text-primary block mb-2">November 2024</time>
              <h2 className="text-2xl font-bold text-white mb-3">
                Twin Activation: Context on Every Click
              </h2>
              <p className="text-white/60 mb-4">
                How per-object Twin activation brings full evidence to every decision point.
              </p>
              <a
                href="#"
                className="text-primary font-medium hover:text-primary/80 inline-flex items-center gap-1"
              >
                Read more <span>→</span>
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
