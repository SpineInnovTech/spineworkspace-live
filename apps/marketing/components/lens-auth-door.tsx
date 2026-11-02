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
    <div className={`ws-site ws-door min-h-screen bg-gradient-to-b from-[var(--iw-ice)] via-[var(--iw-ice)] to-white text-[var(--iw-text-primary)] flex flex-col justify-between ${fontClassName ?? ""}`}>
      <a className="ws-skip sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-white focus:p-3 focus:shadow-md" href="#content">
        Skip to content
      </a>

      <header className="ws-door-header border-b border-[var(--iw-border-accent)] bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-12 py-4">
          <a className="ws-logo flex items-center gap-2.5 font-bold text-[var(--iw-text-primary)]" href={SPINE_WORKSPACE_APEX} aria-label={`${MARKETING_POSITIONING.brand} home`}>
            <BrandMark />
            <span translate="no">{MARKETING_POSITIONING.brand}</span>
          </a>
          <span className="ws-lens-badge inline-flex items-center gap-1.5 rounded-full border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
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
          className="fill-[var(--iw-primary)]/15 [mask-image:radial-gradient(640px_circle_at_center,white,transparent)] pointer-events-none absolute inset-0"
        />

        <section className="ws-door-copy relative z-10 text-left" aria-labelledby="door-title">
          <h1 id="door-title" className="ws-page-title text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--iw-text-primary)] leading-tight">
            {lens.title}
          </h1>
          <p className="ws-page-lead mt-5 text-[16px] sm:text-[18px] leading-relaxed text-[var(--iw-text-secondary)]">
            Sign in or create the workspace seat for this work. You will see only the context,
            evidence, and next work this responsibility is allowed to see.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="h-11 rounded-xl bg-gradient-to-b from-[var(--iw-primary)] to-[var(--iw-primary-hover)] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-3px_rgba(0,111,232,0.35)] hover:from-[var(--iw-primary-hover)] hover:to-[var(--iw-primary-hover)] transition-all"
              asChild
            >
              <a className="ws-btn ws-btn-primary inline-flex items-center gap-2" href={lensSignInUrl(lens.hostLabel)}>
                Sign in <ArrowRight size={16} />
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-[14px] font-semibold text-[var(--iw-text-primary)] shadow-2xs hover:border-[var(--iw-primary)] hover:bg-[#F3F8FE] transition-all"
              asChild
            >
              <a className="ws-btn ws-btn-secondary" href={lensSignUpUrl(lens.hostLabel)}>
                Create account
              </a>
            </Button>
          </div>
          <div className="mt-4">
            <a className="ws-forgot text-[13px] font-medium text-[var(--iw-text-muted)] hover:text-[var(--iw-primary)] transition-colors" href={lensSignInUrl(lens.hostLabel)}>
              Forgot access
            </a>
          </div>
        </section>

        <section className="ws-door-visual relative z-10 rounded-2xl border border-[var(--iw-border-accent)] bg-white p-5 sm:p-7 shadow-[0_20px_60px_-15px_rgba(0,111,232,0.12)] overflow-hidden" aria-label={`${lens.title} lens context`}>
          <BorderBeam size={260} duration={14} colorFrom="var(--iw-primary)" colorTo="#38BDF8" />
          <PageHeroVisual slug={lens.hostLabel} />
          <blockquote className="ws-work-line mt-5 border-l-2 border-[var(--iw-primary)] pl-4 text-[14px] sm:text-[15px] italic text-[var(--iw-text-secondary)]">
            {lens.workLine}
          </blockquote>
          <p className="ws-proof-line mt-5 flex items-center gap-2 text-[13px] font-medium text-[var(--iw-text-primary)]">
            <ShieldCheck className="text-[var(--iw-primary)]" size={17} /> Nothing consequential runs until you accept it.
          </p>
        </section>
      </main>

      <div className="ws-story mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 w-full py-4">
        <ClaimNote />
      </div>

      <footer className="ws-door-footer border-t border-[var(--iw-border)] bg-white py-8">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[var(--iw-text-muted)]">
          <p>{MARKETING_POSITIONING.tagline}</p>
          <p>
            {MARKETING_POSITIONING.brand} is built by{" "}
            <a className="text-[var(--iw-primary)] font-medium hover:underline" href={referralUrl(COMPANY_SITE, "spineworkspace")} rel="noopener noreferrer">
              {MARKETING_POSITIONING.companyName}
            </a>.
          </p>
        </div>
      </footer>
    </div>
  );
}
