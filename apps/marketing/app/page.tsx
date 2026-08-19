import { Metadata } from "next";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { PUBLIC_SOLUTIONS, SOLUTION_GROUPS, getSolutionsByGroup } from "@/lib/solution-taxonomy";
import { HeroSection } from "@/components/hero-section";
import { FinalCTA } from "@/components/final-cta";
import { Footer } from "@/components/footer";
import { Navigation } from "@/components/navigation";

const metadata: Metadata = {
  title: `${MARKETING_POSITIONING.companyName} | ${MARKETING_POSITIONING.tagline}`,
  description: MARKETING_POSITIONING.summary,
  openGraph: {
    title: MARKETING_POSITIONING.productName,
    description: MARKETING_POSITIONING.summary,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: MARKETING_POSITIONING.productName,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: MARKETING_POSITIONING.productName,
    description: MARKETING_POSITIONING.summary,
    image: "/og.png",
  },
};

export default function Home() {
  return (
    <html lang="en" charSet="utf-8">
      <head>{/* Head managed by Metadata component */}</head>
      <body className="antialiased bg-gray-950 text-white">
        <Navigation />
        <HeroSection />
        {/* Section 1: The Operational Breakdown */}
        <section className="section section-primary py-24 md:py-32" id="why">
          <div class="container">
            <div class="section-label mono">THE PROBLEM</div>
            <div class="section-content">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.05em] text-white">
                The enterprise is rich with signal.{" "}
                <span className="italic">It&apos;s just fragmented.</span>
              </h2>
              <p className="mt-6 text-lg text-white/60 leading-relaxed">
                Important context lives across dashboards, docs, conversations, and people&apos;s
                heads. Spine connects the dots, so your organization can operate from the same
                picture.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: The Continuity Loop */}
        <section className="section section-secondary py-24 md:py-32 bg-gray-900/50" id="how">
          <div class="container">
            <div class="section-label mono">THE CONTINUITY LOOP</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                  <svg
                    className="h-6 w-6 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3L14 25" />
                    <path d="M7 8L14 3L21 8" />
                    <circle cx="14" cy="14" r="3" fill="currentColor" />
                    <path d="M5 14H9" />
                    <path d="M19 14H23" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white">Connect</h3>
                <p className="mt-2 text-sm text-white/60">
                  Plug into the tools your teams already use. Spine meets your data where it lives.
                </p>
              </div>
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                  <svg
                    className="h-6 w-6 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3L14 25" />
                    <path d="M7 8L14 3L21 8" />
                    <circle cx="14" cy="14" r="3" fill="currentColor" />
                    <path d="M5 14H9" />
                    <path d="M19 14H23" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white">Assemble</h3>
                <p className="mt-2 text-sm text-white/60">
                  Our context engine resolves relationships, patterns, and meaning across every
                  source.
                </p>
              </div>
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                  <svg
                    className="h-6 w-6 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3L14 25" />
                    <path d="M7 8L14 3L21 8" />
                    <circle cx="14" cy="14" r="3" fill="currentColor" />
                    <path d="M5 14H9" />
                    <path d="M19 14H23" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white">Project</h3>
                <p className="mt-2 text-sm text-white/60">
                  Explore scenarios, spot opportunities, and turn understanding into forward motion.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Intelligence & Governance */}
        <section className="section section-primary py-24 md:py-32" id="ai">
          <div class="container">
            <div class="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] text-white mb-6">
                  AI that acts. <span className="italic">But never goes rogue.</span>
                </h2>
                <p className="text-lg text-white/60 mb-8">
                  Spine gives AI the context it needs to be useful—and the guardrails it needs to be
                  trusted. Every answer traces back to the source.
                </p>
                <FinalCTA />
              </div>
              <div className="relative">
                <div class="absolute inset-0 rounded-full opacity-10 blur-[200px] bg-primary/20"></div>
                <div class="grid grid-cols-2 gap-4 pt-8">
                  <div className="rounded-xl bg-white/003 border border-white/005 p-4">
                    <div className="h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-3">
                      <ShieldCheck className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-white">Verified Context</h3>
                    <p className="text-sm text-white/60">
                      Every AI answer traces back to source systems with cryptographic lineage.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/003 border border-white/005 p-4">
                    <div className="h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-3">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-white">Risk-Governed</h3>
                    <p className="text-sm text-white/60">
                      Rule R5 evaluates risk. High-impact actions require human approval.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Metrics */}
        <section className="section section-secondary py-24 md:py-32 bg-gray-900/50">
          <div class="container">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="text-5xl font-bold text-primary mb-2">
                  10<span className="text-white/30">×</span>
                </div>
                <p className="text-sm text-white/60 faster-to-insight">faster to insight</p>
              </div>
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="text-5xl font-bold text-primary mb-2">1</div>
                <p className="text-sm text-white/60 shared-source">shared source of truth</p>
              </div>
              <div className="group round-blur p-6 bg-white/002 border border-white/005 hover:border-white/010 transition-colors">
                <div className="text-5xl font-bold text-primary mb-2">∞</div>
                <p className="text-sm text-white/60 possibility-unlocked">possibility unlocked</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: CTA */}
        <section className="section section-primary py-24 md:py-32" id="contact">
          <div class="container">
            <div class="max-w-2xl mx-auto text-center">
              <h2 className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] text-white mb-6">
                Give every role <span className="italic">a clearer place to work.</span>
              </h2>
              <p className="text-lg text-white/60 mb-8">
                Start with Spine Workspace. Bring the systems you already trust, then let the
                workspace organize the work around each role.
              </p>
              <FinalCTA />
            </div>
          </div>
        </section>

        <Footer />
      </body>
    </html>
  );
}

export { metadata };
