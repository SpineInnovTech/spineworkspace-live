import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import {
  FOOTER_BRAND_DESCRIPTION,
  FOOTER_BRAND_STATEMENT,
  FOOTER_CLOSING_LINE,
  FOOTER_COPYRIGHT,
  FOOTER_GROUPS,
  FOOTER_LEGAL_LINKS,
} from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

const CLOSING = MARKETING_POSITIONING.closingCta;

export function SiteFooter() {
  return (
    <footer className="ws-footer">
      {/* Shared closing CTA (master section 00). */}
      <div className="ws-footer-callout">
        <div>
          <h2>{CLOSING.heading}</h2>
          <p>{CLOSING.body}</p>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href={CLOSING.primary.href}>
            {CLOSING.primary.label} <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href={CLOSING.secondary.href}>
            {CLOSING.secondary.label}
          </Link>
        </div>
      </div>

      <div className="ws-footer-top">
        <div className="ws-footer-brand">
          <Link className="ws-logo" href="/" aria-label={`${MARKETING_POSITIONING.brand} home`}>
            <BrandMark />
            <span>{MARKETING_POSITIONING.brand}</span>
          </Link>
          <p className="ws-footer-statement">{FOOTER_BRAND_STATEMENT}</p>
          <p className="ws-footer-desc">{FOOTER_BRAND_DESCRIPTION}</p>
        </div>
        <div className="ws-footer-cols">
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title} className="ws-footer-col" aria-label={group.title}>
              <p className="ws-footer-col-title">{group.title}</p>
              {group.links.map((link) => {
                const external = link.href.startsWith("http");
                return external ? (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ) : (
                  <Link key={link.href} href={link.href}>
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          ))}
        </div>
      </div>

      <div className="ws-footer-base">
        <p className="ws-footer-closing">{FOOTER_CLOSING_LINE}</p>
        <div className="ws-footer-legal">
          {FOOTER_LEGAL_LINKS.length > 0 ? (
            <nav aria-label="Legal" className="ws-footer-legal-links">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          ) : null}
          <p>{FOOTER_COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  );
}
