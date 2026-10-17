import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { COMPANY_SITE } from "@/lib/product-paths";
import { FOOTER_BRAND_DESCRIPTION, FOOTER_GROUPS, GET_STARTED } from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function SiteFooter() {
  return (
    <footer className="ws-footer">
      <div className="ws-footer-callout">
        <div>
          <p className="ws-eyebrow">The connected workspace for people and AI</p>
          <h2>Your work already has the data.</h2>
          <p>Give people and AI the same governed business context.</p>
        </div>
        <a className="ws-btn ws-btn-primary" href={GET_STARTED.href}>
          Start your workspace <ArrowRight size={16} />
        </a>
      </div>

      <div className="ws-footer-top">
        <div className="ws-footer-brand">
          <Link className="ws-logo" href="/" aria-label="SpineWorkspace home">
            <BrandMark />
            <span>SpineWorkspace</span>
          </Link>
          <p className="ws-footer-desc">{FOOTER_BRAND_DESCRIPTION}</p>
        </div>
        <div className="ws-footer-cols">
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title} className="ws-footer-col" aria-label={group.title}>
              <p className="ws-footer-col-title">{group.title}</p>
              {group.links.map((link) => {
                const external = link.href.startsWith("http");
                return external ? (
                  <a key={link.href} href={link.href}>{link.label}</a>
                ) : (
                  <Link key={link.href} href={link.href}>{link.label}</Link>
                );
              })}
            </nav>
          ))}
        </div>
      </div>

      <div className="ws-footer-base">
        <p>
          SpineWorkspace is built by{" "}
          <a href={COMPANY_SITE} rel="noopener noreferrer">{MARKETING_POSITIONING.companyName}</a>.
        </p>
        <p>&copy; {new Date().getFullYear()} {MARKETING_POSITIONING.legalEntity}. All rights reserved.</p>
      </div>
    </footer>
  );
}
