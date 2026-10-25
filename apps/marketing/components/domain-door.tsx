import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionPricingPanel } from "@/components/solution-pricing-panel";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { domainDoorContent } from "@/lib/domain-door-content";
import { lead } from "@/lib/scan-copy";
import type { LaunchSolutionId } from "@/lib/launch-solutions";
import { launchSolutionById } from "@/lib/launch-solutions";
import { lensSignInUrl, lensSignUpUrl } from "@/lib/workspace-lenses";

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
  const evaluateHref = content.hero.primary?.href ?? `/contact?topic=${meta.workflowParam}`;
  const signInHref = lensSignInUrl(meta.hostLabel);
  const signUpHref = lensSignUpUrl(meta.hostLabel);

  return (
    <ProductFrame headerVariant="lens" lensHostLabel={meta.hostLabel}>
      <PageHero hero={content.hero} />

      <section id="why-domain" className="ws-home-section" aria-labelledby={`${id}-intro`}>
        <div className="ws-section-intro">
          <h2 id={`${id}-intro`}>{content.introHeading}</h2>
        </div>
        {content.introParagraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="ws-prose">
            {paragraph}
          </p>
        ))}
      </section>

      <section id="workbench" className="ws-home-section" aria-labelledby={`${id}-preview`}>
        <div className="ws-section-intro">
          <h2 id={`${id}-preview`}>{content.previewHeading}</h2>
        </div>
        <div className="ws-solution-preview-wrap">
          <SolutionWorkbenchPreview domain={meta.previewDomain} />
        </div>
        <p className="ws-illustrative-label">Illustrative view</p>
        <p className="ws-home-note">
          Projection depends on role, department, industry, workspace policy and current work
          context.
        </p>
      </section>

      <section id="features" className="ws-home-section" aria-labelledby={`${id}-workflow`}>
        <div className="ws-section-intro">
          <h2 id={`${id}-workflow`}>{content.workflowHeading}</h2>
        </div>
        <div className="ws-card-grid">
          {content.workflow.map((step) => (
            <article className="ws-content-card" key={step.title}>
              <h3>{step.title}</h3>
              <p>{lead(step.body)}</p>
            </article>
          ))}
        </div>
        {content.availabilityNote ? (
          <p className="ws-home-note">{content.availabilityNote}</p>
        ) : null}
      </section>

      {content.establish && content.establishHeading ? (
        <section className="ws-home-section ws-home-section-soft" aria-labelledby={`${id}-establish`}>
          <div className="ws-section-intro">
            <h2 id={`${id}-establish`}>{content.establishHeading}</h2>
          </div>
          <ul className="ws-point-grid">
            {content.establish.map((item) => (
              <li key={item}>
                <span className="ws-point-check">
                  <Check size={15} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {content.establishNote ? (
            <p className="ws-home-note">{content.establishNote}</p>
          ) : null}
        </section>
      ) : null}

      <SolutionPricingPanel
        solutionName={meta.navLabel}
        workflowParam={meta.workflowParam}
        hostLabel={meta.hostLabel}
      />

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby={`${id}-final`}>
        <div>
          <h2 id={`${id}-final`}>{content.finalHeading}</h2>
        </div>
        <div className="ws-cta-row">
          <Link href={evaluateHref} className="ws-btn ws-btn-primary">
            {content.evaluateCta}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href={content.secondaryCtaHref} className="ws-btn ws-btn-ghost">
            {content.secondaryCtaLabel}
          </Link>
        </div>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-secondary" href={signInHref}>
            Sign in to {meta.navLabel}
          </a>
          <a className="ws-btn ws-btn-ghost" href={signUpHref}>
            Create account
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
