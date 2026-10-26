import type { ReactNode } from "react";

import { MarketingCtaLink } from "@/components/marketing-cta";

/**
 * Shared marketing sections. The product site keeps one small trust note that
 * every page shows at the foot of its content, stating the limits of the
 * claims made on the page (master section 26.F: never fabricate metrics,
 * logos, prices, certifications, availability, or "single source of truth").
 */

import { BorderBeam } from "@/components/ui/border-beam";

export type PageCtaAction = {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
};

export function PageFinalCta({
  titleId,
  title,
  lead,
  actions,
  children,
}: {
  titleId: string;
  title: string;
  lead?: string;
  actions: PageCtaAction[];
  children?: ReactNode;
}) {
  return (
    <section className="ws-final-cta ws-page-final-cta relative overflow-hidden border-t border-[#D6E8F8] bg-[#EBF7FF] py-16 lg:py-20" aria-labelledby={titleId}>
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[24px] border border-[#CBE5FA] bg-white p-8 shadow-[0_20px_55px_rgba(0,111,232,0.08)] sm:p-10 lg:grid-cols-[1.4fr_.6fr]">
          <BorderBeam size={220} duration={13} colorFrom="#006FE8" colorTo="#38BDF8" />
          <div>
            <h2 id={titleId} className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#082B5E]">
              {title}
            </h2>
            {lead ? <p className="mt-3 text-base leading-relaxed text-[#4E607A]">{lead}</p> : null}
          </div>
          <div className="ws-cta-row flex flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            {actions.map((action) => (
              <MarketingCtaLink
                key={`${action.href}-${action.label}`}
                href={action.href}
                variant={action.variant === "secondary" ? "secondary" : "primary"}
                showArrow={action.variant !== "secondary"}
              >
                {action.label}
              </MarketingCtaLink>
            ))}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

const TRUST_LINE =
  "Capabilities, availability and supported systems are confirmed per deployment during evaluation.";

const CLAIM_FOOTNOTE =
  "Illustrations are indicative. Source systems stay authoritative. Authority stays with people.";

export function ClaimNote() {
  return (
    <section className="ws-trust border-t border-[#D6E8F8] bg-[#F8FBFF] py-8 text-center text-xs text-[#526479]" aria-label="Limits of these claims">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <p>
          {TRUST_LINE} {CLAIM_FOOTNOTE}
        </p>
      </div>
    </section>
  );
}
