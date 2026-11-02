import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { ProductFrame } from "@/components/product-frame";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Button } from "@/components/ui/button";

/**
 * Real 404 (section 25). Next renders this with a 404 status for unmatched
 * routes; the apex middleware lets unknown paths fall through to here rather
 * than redirecting home.
 */
export default function NotFound() {
  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered relative flex min-h-[560px] flex-col justify-center overflow-x-clip border-b border-[var(--iw-border-accent)] bg-gradient-to-b from-[var(--iw-ice)] via-[var(--iw-ice)] to-white pt-[104px] pb-16 lg:pt-[120px] lg:pb-20" aria-labelledby="not-found-title">
        <DotPattern
          width={22}
          height={22}
          cx={1}
          cy={1}
          cr={1.1}
          className="fill-[var(--iw-primary)]/15 [mask-image:radial-gradient(640px_circle_at_center,white,transparent)]"
        />
        <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12 text-center">
          <div className="ws-page-hero-copy mx-auto max-w-2xl">
            <h1 id="not-found-title" className="ws-page-title text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--iw-text-primary)] leading-tight">
              We couldn&rsquo;t find that page.
            </h1>
            <p className="ws-page-lead mt-5 text-[16px] sm:text-[18px] leading-relaxed text-[var(--iw-text-secondary)]">
              Explore how SpineWorkspace works, review the initial workflows or return to the homepage.
            </p>
            <div className="ws-cta-row mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-11 rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-3px_rgba(0,111,232,0.35)] hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)] transition-all"
                asChild
              >
                <Link className="ws-btn ws-btn-primary inline-flex items-center gap-2" href="/">
                  Back to home <ArrowRight size={16} />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-[14px] font-semibold text-[var(--iw-text-primary)] shadow-2xs hover:border-[var(--iw-primary)] hover:bg-[#F3F8FE] transition-all"
                asChild
              >
                <Link className="ws-btn ws-btn-secondary" href="/solutions">
                  Explore solutions
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
