import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import {
  FOOTER_BRAND_DESCRIPTION,
  FOOTER_BRAND_STATEMENT,
  FOOTER_GROUPS,
} from "@/lib/site-structure";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { referralUrl, SITE_LINKS } from "@/lib/site-links";
import { apexMarketingUrl } from "@/lib/marketing-apex-url";

export function SiteFooter({ domainDoor = false }: { domainDoor?: boolean }) {
  const corporateUrl = referralUrl(SITE_LINKS.corporate, "spineworkspace");
  const publicHref = (href: string) => domainDoor ? apexMarketingUrl(href) : href;

  return (
    <footer className="border-t-4 border-[#006FE8] bg-[#082B5E] text-white">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid gap-12 border-b border-white/20 pb-12 lg:grid-cols-[1fr_2.4fr] lg:gap-12">
          <div className="space-y-6">
            <Link
              href={publicHref("/")}
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9BCAFF]"
              aria-label={`${MARKETING_POSITIONING.brand} home`}
            >
              <BrandMark />
              <span className="text-[22px] font-bold tracking-tight text-white" translate="no">
                Spine<span className="text-[#9BCAFF]">Workspace</span>
              </span>
            </Link>
            <h2 className="text-[length:min(clamp(1.6rem,2.8vw,2.4rem),var(--marketing-heading-size))] font-semibold leading-[1.2] tracking-tight text-white">
              {FOOTER_BRAND_STATEMENT}
            </h2>
            <p className="max-w-[420px] text-[14px] leading-relaxed text-[#CBD9EB]">
              {FOOTER_BRAND_DESCRIPTION}
            </p>
            <div>
              <Link
                href={publicHref("/contact")}
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#9BCAFF] transition hover:text-white"
              >
                Talk to Spine InnovTech <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className={`space-y-4 ${group.title === "Solutions" ? "col-span-2" : ""}`}>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9BCAFF]">
                  {group.title}
                </h3>
                <ul className={group.title === "Solutions" ? "grid grid-cols-2 gap-x-4 gap-y-2.5" : "space-y-2.5"}>
                  {group.links.map((link) => {
                    const external = link.href.startsWith("http");
                    return (
                      <li key={link.href}>
                        {external ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] text-[#CBD9EB] transition hover:text-white"
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link
                            href={publicHref(link.href)}
                            className="text-[13px] text-[#CBD9EB] transition hover:text-white"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="ws-footer-base flex flex-wrap items-center justify-between gap-4 pt-8 text-[12px] text-[#CBD9EB]">
          <p>
            © {new Date().getFullYear()} Spine InnovTech Private Limited. All rights reserved. Built in Coimbatore, TamilNadu, India.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={corporateUrl}
              className="text-[#CBD9EB] transition hover:text-white"
            >
              Spine InnovTech
            </a>
            <a
              href="mailto:connect@spineworkspace.com"
              className="inline-flex items-center gap-1.5 text-[#CBD9EB] transition hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" /> connect@spineworkspace.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
