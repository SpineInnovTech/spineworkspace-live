import { COMPANY_SITE } from "@/lib/product-paths";
import { FOOTER_BRAND_DESCRIPTION, FOOTER_GROUPS } from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function SiteFooter() {
  return (
    <footer className="ws-footer">
      <div className="ws-footer-top">
        <div className="ws-footer-brand">
          <a className="ws-logo" href="/">
            SpineWorkspace
          </a>
          <p className="ws-footer-desc">{FOOTER_BRAND_DESCRIPTION}</p>
        </div>
        <div className="ws-footer-cols">
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title} className="ws-footer-col" aria-label={group.title}>
              <p className="ws-footer-col-title">{group.title}</p>
              {group.links.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          ))}
        </div>
      </div>
      <div className="ws-footer-base">
        <p>
          SpineWorkspace is built by{" "}
          <a href={COMPANY_SITE} rel="noopener noreferrer">
            {MARKETING_POSITIONING.companyName}
          </a>
          .
        </p>
        <p>
          &copy; {new Date().getFullYear()} {MARKETING_POSITIONING.legalEntity}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
