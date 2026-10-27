import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionPricingPanel } from "@/components/solution-pricing-panel";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { MagicCard } from "@/components/ui/magic-card";
import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";
import { domainDoorContent } from "@/lib/domain-door-content";
import { lead } from "@/lib/scan-copy";
import type { LaunchSolutionId } from "@/lib/launch-solutions";
import { launchSolutionById } from "@/lib/launch-solutions";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";
import { apexMarketingUrl } from "@/lib/marketing-apex-url";

type DomainDoorProps = {
  id: LaunchSolutionId;
};

/**
 * Subdomain door for a launch solution host
 * (`{host}.spineworkspace.com`). Content Master §§11–15; served on the
 * domain host, not apex `/solutions/*`.
 */
export function DomainDoor({ id }: DomainDoorProps) {
  const content = domainDoorContent(id);
  const meta = launchSolutionById(id);
  const evaluateHref = apexMarketingUrl(content.hero.primary?.href ?? `/contact?topic=${meta.workflowParam}`);
  const signInHref = lensSignInUrl(meta.hostLabel);
  const signUpHref = lensSignUpUrl(meta.hostLabel);

  return (
    <ProductFrame headerVariant="lens" lensHostLabel={meta.hostLabel}>
      <PageHero hero={{
        ...content.hero,
        primary: { label: "Sign up", href: signUpHref },
        secondary: { label: "View the workbench", href: "#workbench" },
      }} />

      <nav aria-label="Solution sections" className="border-b border-[#D9E4EF] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap gap-x-6 px-5 sm:px-8 lg:px-12">
          {[['#features', 'Features'], ['#workbench', 'Workbench'], ['#pricing', 'Pricing'], [signInHref, 'Log in']].map(([href, label]) => <Link key={label} href={href} className="inline-flex min-h-11 items-center text-sm font-medium text-[#0055B8] hover:underline">{label}</Link>)}
        </div>
      </nav>

      <section id="why-domain" className="ws-home-section py-16 sm:py-20 border-b border-[#D9E4EF] bg-white" aria-labelledby={`${id}-intro`}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-2xl">
            <h2 id={`${id}-intro`} className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              {content.introHeading}
            </h2>
          </div>
          <div className="space-y-4 max-w-3xl">
            {content.introParagraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="ws-prose text-[15px] sm:text-[16px] leading-relaxed text-[#3A506B]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section id="workbench" className="ws-home-section py-16 sm:py-20 border-b border-[#D9E4EF] bg-[#F4F9FD]" aria-labelledby={`${id}-preview`}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-2xl">
            <h2 id={`${id}-preview`} className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              {content.previewHeading}
            </h2>
          </div>
          <div className="ws-solution-preview-wrap relative overflow-hidden rounded-2xl border border-[#CBE5FA] bg-white p-3 sm:p-5 shadow-[0_12px_40px_-12px_rgba(0,111,232,0.12)]">
            <BorderBeam size={280} duration={16} colorFrom="#006FE8" colorTo="#38BDF8" />
            <SolutionWorkbenchPreview domain={meta.previewDomain} />
          </div>
          <p className="ws-illustrative-label mt-4 text-[12px] font-semibold uppercase tracking-wider text-[#0055B8]">
            Illustrative view
          </p>
          <p className="ws-home-note mt-1 text-[13px] text-[#526479]">
            Projection depends on role, department, industry, workspace policy and current work context.
          </p>
        </div>
      </section>

      <section id="features" className="ws-home-section py-16 sm:py-20 border-b border-[#D9E4EF] bg-white" aria-labelledby={`${id}-workflow`}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-2xl">
            <h2 id={`${id}-workflow`} className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              {content.workflowHeading}
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {content.workflow.map((step) => (
              <article className="ws-content-card group h-full" key={step.title}>
                <MagicCard gradientColor="#006FE812" className="flex h-full flex-col justify-between rounded-2xl border border-[#D9E4EF] bg-white p-6 sm:p-7 shadow-xs">
                  <div>
                    <h3 className="text-lg font-bold text-[#032D60] mb-3 leading-snug">{step.title}</h3>
                    <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#3A506B]">{lead(step.body)}</p>
                  </div>
                </MagicCard>
              </article>
            ))}
          </div>
          {content.availabilityNote ? (
            <p className="ws-home-note mt-8 text-[13px] text-[#526479] max-w-3xl">{content.availabilityNote}</p>
          ) : null}
        </div>
      </section>

      {content.establish && content.establishHeading ? (
        <section className="ws-home-section ws-home-section-soft py-16 sm:py-20 bg-[#F4F9FD] border-b border-[#D9E4EF]" aria-labelledby={`${id}-establish`}>
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
            <div className="ws-section-intro mb-8 max-w-2xl">
              <h2 id={`${id}-establish`} className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
                {content.establishHeading}
              </h2>
            </div>
            <ul className="ws-point-grid grid gap-4 sm:grid-cols-2 max-w-3xl">
              {content.establish.map((item) => (
                <li key={item} className="flex items-start gap-3 rounded-xl border border-[#D9E4EF] bg-white p-4 shadow-2xs">
                  <span className="ws-point-check flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF5FC] text-[#0055B8]">
                    <Check size={14} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-medium text-[#032D60]">{item}</span>
                </li>
              ))}
            </ul>
            {content.establishNote ? (
              <p className="ws-home-note mt-6 text-[13px] text-[#526479] max-w-3xl">{content.establishNote}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      <SolutionPricingPanel
        solutionName={meta.navLabel}
        workflowParam={meta.workflowParam}
        hostLabel={meta.hostLabel}
      />

      <section className="ws-final-cta ws-page-final-cta py-16 sm:py-20 border-b border-[#D9E4EF] bg-white" aria-labelledby={`${id}-final`}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="relative overflow-hidden rounded-2xl border border-[#CBE5FA] bg-gradient-to-b from-[#EBF7FF] to-[#F5FAFF] p-8 sm:p-12 text-center shadow-[0_12px_40px_-12px_rgba(0,111,232,0.15)]">
            <BorderBeam size={260} duration={14} colorFrom="#006FE8" colorTo="#38BDF8" />
            <div>
              <h2 id={`${id}-final`} className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#032D60] leading-tight max-w-2xl mx-auto">
                {content.finalHeading}
              </h2>
            </div>
            <div className="ws-cta-row mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                className="h-11 rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] px-6 text-[14px] font-semibold text-white shadow-[0_6px_18px_-3px_rgba(0,111,232,0.35)] hover:from-[#0062CC] hover:to-[#00489E] transition-all"
                asChild
              >
                <Link href={evaluateHref} className="ws-btn ws-btn-primary inline-flex items-center gap-2">
                  {content.evaluateCta}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border border-[#C5D8EC] bg-white px-6 text-[14px] font-semibold text-[#032D60] shadow-2xs hover:border-[#006FE8] hover:bg-[#F3F8FE] transition-all"
                asChild
              >
                <Link href={apexMarketingUrl(content.secondaryCtaHref)} className="ws-btn ws-btn-ghost">
                  {content.secondaryCtaLabel}
                </Link>
              </Button>
            </div>
            <div className="ws-cta-row mt-4 flex flex-wrap items-center justify-center gap-4 text-[13px]">
              <a className="ws-btn ws-btn-secondary inline-flex items-center text-[#0055B8] font-semibold hover:underline" href={signInHref}>
                Sign in to {meta.navLabel}
              </a>
              <span className="text-[#94A3B8]" aria-hidden="true">·</span>
              <a className="ws-btn ws-btn-ghost inline-flex items-center text-[#526479] hover:text-[#032D60]" href={signUpHref}>
                Create account
              </a>
            </div>
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
