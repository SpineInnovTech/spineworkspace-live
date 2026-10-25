import type { ReactNode } from "react";

import { MarketingCtaLink } from "@/components/marketing-cta";

/**
 * Shared marketing sections. The product site keeps one small trust note that
 * every page shows at the foot of its content, stating the limits of the
 * claims made on the page (master section 26.F: never fabricate metrics,
 * logos, prices, certifications, availability, or "single source of truth").
 */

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
    <section className="ws-final-cta ws-page-final-cta" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>{title}</h2>
        {lead ? <p>{lead}</p> : null}
      </div>
      <div className="ws-cta-row">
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
      {children}
    </section>
  );
}

const TRUST_LINE =
  "Capabilities, availability and supported systems are confirmed per deployment during evaluation.";

const CLAIM_FOOTNOTE =
  "Illustrations are indicative. Source systems stay authoritative. Authority stays with people.";

export function ClaimNote() {
  return (
    <section className="ws-trust" aria-label="Limits of these claims">
      <p>
        {TRUST_LINE} {CLAIM_FOOTNOTE}
      </p>
    </section>
  );
}
