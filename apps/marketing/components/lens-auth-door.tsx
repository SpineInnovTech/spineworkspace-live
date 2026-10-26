import { ArrowRight, ShieldCheck } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { PageHeroVisual } from "@/components/marketing-visuals";
import { ClaimNote } from "@/components/product-sections";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { DotPattern } from "@/components/ui/dot-pattern";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { COMPANY_SITE } from "@/lib/product-paths";
import { referralUrl } from "@/lib/site-links";
import type { WorkspaceLens } from "@/lib/workspace-lenses";
import {
  lensSignInUrl,
  lensSignUpUrl,
  SPINE_WORKSPACE_APEX,
} from "@/lib/workspace-lenses";

type Props = { lens: WorkspaceLens; fontClassName?: string };

export function LensAuthDoor({ lens, fontClassName }: Props) {
  return (
    <div className={`ws-site ws-door min-h-screen bg-gradient-to-b from-[#EBF7FF] via-[#F4FAFF] to-white text-[#032D60] flex flex-col justify-between ${fontClassName ?? ""}`}>
      <a className="ws-skip sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:p-3 focus:shadow-md" href="#content">
        Skip to content
      </a>

      <header className="ws-door-header border-b border-[#D6E8F8] bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12 py-4">
          <a className="ws-logo flex items-center gap-2.5 font-bold text-[#032D60]" href={SPINE_WORKSPACE_APEX} aria-label={`${MARKETING_POSITIONING.brand} home`}>
            <BrandMark />
            <span translate="no">{MARKETING_POSITIONING.brand}</span>
          </a>
          <span className="ws-lens-badge inline-flex items-center gap-1.5 rounded-full border border-[#CBE5FA] bg-[#F0F8FF] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[#006FE8]">
            {lens.title}
          </span>
        </div>
      </header>

      <main id="content" className="ws-door-shell relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 lg:py-20 flex-1 grid gap-12 lg:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] items-center">
        <DotPattern
          width={22}
          height={22}
          cx={1}
          cy={1}
          cr={1.1}
          className="fill-[#006FE8]/15 [mask-image:radial-gradient(640px_circle_at_center,white,transparent)] pointer-events-none absolute inset-0"
        />

        <section className="ws-door-copy relative z-10 text-left" aria-labelledby="door-title">
          <h1 id="door-title" className="ws-page-title text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#032D60] leading-tight">
            {lens.title}
          </h1>
          <p className="ws-page-lead mt-5 text-[16px] sm:text-[18px] leading-relaxed text-[#3A506B]">
            Sign in or create the workspace seat for this work. You will see only the context,
            evidence, and next work this responsibility is allowed to see.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="h-11 rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-3px_rgba(0,111,232,0.35)] hover:from-[#0062CC] hover:to-[#00489E] transition-all"
              asChild
            >
              <a className="ws-btn ws-btn-primary inline-flex items-center gap-2" href={lensSignInUrl(lens.hostLabel)}>
                Sign in <ArrowRight size={16} />
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-xl border border-[#C5D8EC] bg-white px-6 text-[14px] font-semibold text-[#032D60] shadow-2xs hover:border-[#006FE8] hover:bg-[#F3F8FE] transition-all"
              asChild
            >
              <a className="ws-btn ws-btn-secondary" href={lensSignUpUrl(lens.hostLabel)}>
                Create account
              </a>
            </Button>
          </div>
          <div className="mt-4">
            <a className="ws-forgot text-[13px] font-medium text-[#526479] hover:text-[#006FE8] transition-colors" href={lensSignInUrl(lens.hostLabel)}>
              Forgot access
            </a>
          </div>
        </section>

        <section className="ws-door-visual relative z-10 rounded-2xl border border-[#CBE5FA] bg-white p-5 sm:p-7 shadow-[0_20px_60px_-15px_rgba(0,111,232,0.12)] overflow-hidden" aria-label={`${lens.title} lens context`}>
          <BorderBeam size={260} duration={14} colorFrom="#006FE8" colorTo="#38BDF8" />
          <PageHeroVisual slug={lens.hostLabel} />
          <blockquote className="ws-work-line mt-5 border-l-2 border-[#006FE8] pl-4 text-[14px] sm:text-[15px] italic text-[#3A506B]">
            {lens.workLine}
          </blockquote>
          {lens.example ? (
            <div className="ws-example mt-5 rounded-xl border border-[#D9E4EF] bg-[#F8FBFF] p-4 text-[13px]">
              <span className="ws-example-label block text-[11px] font-bold uppercase tracking-wider text-[#006FE8] mb-1">
                Illustrative example
              </span>
              <span className="block font-medium text-[#032D60] mb-1">{lens.example.label}</span>
              <span className="ws-example-sources block text-[#526479]">Sources: {lens.example.sources}</span>
            </div>
          ) : null}
          <p className="ws-proof-line mt-5 flex items-center gap-2 text-[13px] font-medium text-[#032D60]">
            <ShieldCheck className="text-[#006FE8]" size={17} /> Nothing consequential runs until you accept it.
          </p>
        </section>
      </main>

      <div className="ws-story mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 w-full py-4">
        <ClaimNote />
      </div>

      <footer className="ws-door-footer border-t border-[#D9E4EF] bg-white py-8">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#526479]">
          <p>{MARKETING_POSITIONING.tagline}</p>
          <p>
            {MARKETING_POSITIONING.brand} is built by{" "}
            <a className="text-[#006FE8] font-medium hover:underline" href={referralUrl(COMPANY_SITE, "spineworkspace")} rel="noopener noreferrer">
              {MARKETING_POSITIONING.companyName}
            </a>.
          </p>
        </div>
      </footer>
    </div>
  );
}
