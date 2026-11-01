import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { ProductFrame } from "@/components/product-frame";
import { DotPattern } from "@/components/ui/dot-pattern";
import { Button } from "@/components/ui/button";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

const hero = ROUTE_HERO["/thank-you"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/thank-you",
  },
};

export default function ThankYouPage() {
  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered relative flex min-h-[560px] flex-col justify-center overflow-x-clip border-b border-[#D6E8F8] bg-gradient-to-b from-[#EBF7FF] via-[#F4FAFF] to-white pt-[104px] pb-16 lg:pt-[120px] lg:pb-20" aria-labelledby="thank-you-title">
        <DotPattern
          width={22}
          height={22}
          cx={1}
          cy={1}
          cr={1.1}
          className="fill-[#006FE8]/15 [mask-image:radial-gradient(640px_circle_at_center,white,transparent)]"
        />
        <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12 text-center">
          <div className="ws-page-hero-copy mx-auto max-w-2xl">
            <h1 id="thank-you-title" className="ws-page-title text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#032D60] leading-tight">
              {hero.heading}
            </h1>
            <p className="ws-page-lead mt-5 text-[16px] sm:text-[18px] leading-relaxed text-[#3A506B]">{lead(hero.intro[0] ?? "")}</p>
            <div className="ws-cta-row mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-11 rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-3px_rgba(0,111,232,0.35)] hover:from-[#0062CC] hover:to-[#00489E] transition-all"
                asChild
              >
                <Link className="ws-btn ws-btn-primary inline-flex items-center gap-2" href="/">
                  Return to SpineWorkspace <ArrowRight size={16} />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border border-[#C5D8EC] bg-white px-6 text-[14px] font-semibold text-[#032D60] shadow-2xs hover:border-[#006FE8] hover:bg-[#F3F8FE] transition-all"
                asChild
              >
                <Link className="ws-btn ws-btn-secondary" href="/how-it-works">
                  Explore how it works
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
