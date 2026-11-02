import Link from "@/components/marketing-link";
import { ArrowUpRight, ChevronDown, Mail } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { FOOTER_BRAND_STATEMENT, FOOTER_GROUPS, type NavChild } from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { referralUrl, SITE_LINKS } from "@/lib/site-links";
import { apexMarketingUrl } from "@/lib/marketing-apex-url";

export function SiteFooter({ domainDoor = false }: { domainDoor?: boolean }) {
  const corporateUrl = referralUrl(SITE_LINKS.corporate, "spineworkspace");
  const publicHref = (href: string) => domainDoor ? apexMarketingUrl(href) : href;
  const linkClass = "inline-flex min-h-9 items-center rounded-sm py-1 text-[13px] leading-5 text-[var(--iw-text-secondary)] transition hover:text-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]";

  function links(items: NavChild[], solutions: boolean) {
    return (
      <ul className={solutions ? "grid grid-cols-2 items-start gap-x-6" : "space-y-0.5"}>
        {items.map((link) => (
          <li key={link.href}>
            {link.href.startsWith("http") ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {link.label}
              </a>
            ) : (
              <Link href={publicHref(link.href)} className={linkClass}>
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <footer className="border-t border-[var(--iw-border-accent)] bg-[#F6FAFF] text-[var(--iw-text-primary)]">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
        <div className="flex flex-col gap-5 border-b border-[var(--iw-border-accent)] pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <Link
              href={publicHref("/")}
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
              aria-label={`${MARKETING_POSITIONING.brand} home`}
            >
              <BrandMark />
              <span className="text-[20px] font-bold tracking-tight" translate="no">
                Spine<span className="text-[var(--iw-primary-hover)]">Workspace</span>
              </span>
            </Link>
            <p className="text-sm leading-6 text-[var(--iw-text-secondary)]">{FOOTER_BRAND_STATEMENT}</p>
          </div>
          <Link
            href={publicHref("/contact")}
            className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg border border-[#CBDDEE] bg-white px-4 text-sm font-semibold text-[var(--iw-text-primary)] transition hover:border-[var(--iw-primary)] hover:text-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
          >
            Contact us <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Footer navigation" className="py-5 [&>div:last-child>details]:border-b-0 lg:grid lg:grid-cols-6 lg:gap-x-6 lg:py-8">
          {FOOTER_GROUPS.map((group) => {
            const solutions = group.title === "Solutions";
            return (
              <div key={group.title} className={solutions ? "lg:col-span-2" : ""}>
                <div className="hidden lg:block">
                  <h2 className="mb-3 text-xs font-semibold tracking-wide text-[var(--iw-text-primary)]">{group.title}</h2>
                  {links(group.links, solutions)}
                </div>
                <details className="group border-b border-[var(--iw-border-accent)] lg:hidden">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-sm py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--iw-primary)] [&::-webkit-details-marker]:hidden">
                    {group.title}
                    <ChevronDown className="h-4 w-4 text-[var(--iw-text-secondary)] transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="pb-4">{links(group.links, solutions)}</div>
                </details>
              </div>
            );
          })}
        </nav>

        <div className="ws-footer-base flex flex-col gap-4 border-t border-[var(--iw-border-accent)] pt-6 text-xs leading-5 text-[var(--iw-text-secondary)] lg:flex-row lg:items-center lg:justify-between">
          <p>© {new Date().getFullYear()} Spine InnovTech Private Limited. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={corporateUrl} className="rounded-sm hover:text-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]">
              Spine InnovTech
            </a>
            <a
              href="mailto:connect@spineworkspace.com"
              className="inline-flex items-center gap-1.5 rounded-sm hover:text-[var(--iw-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--iw-primary)]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" /> connect@spineworkspace.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
