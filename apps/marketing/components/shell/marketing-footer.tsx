/**
 * Marketing Footer Component
 *
 * This component provides the footer for all marketing sites.
 * It adapts its content based on the site kind (firm, product, solution).
 */

import Link from "next/link";
import { getNavigationConfig } from "../../config/navigation";
import { type SiteKind } from "../../config/sites";
import { firmFooterLinks } from "../../content/firm/homepage";

interface MarketingFooterProps {
  siteKind: SiteKind;
  solutionId?: string;
}

export function MarketingFooter({ siteKind, solutionId }: MarketingFooterProps) {
  const navigationConfig = solutionId
    ? getNavigationConfig("solution")
    : getNavigationConfig(siteKind);

  // Get appropriate footer links based on site kind
  const footerLinks =
    siteKind === "firm"
      ? firmFooterLinks
      : {
          product: [
            { label: "How It Works", href: "/how-it-works" },
            { label: "Twin", href: "/twin" },
            { label: "Governance", href: "/governance" },
            { label: "Integrations", href: "/integrations" },
            { label: "Marketplace", href: "/marketplace" },
            { label: "Pricing", href: "/pricing" },
          ],
          resources: [
            { label: "Blog", href: "/blog" },
            { label: "Changelog", href: "/changelog" },
            { label: "Documentation", href: "/docs", external: true },
          ],
          company: [
            { label: "About", href: "/company" },
            { label: "Careers", href: "/company/careers" },
            { label: "Contact", href: "/company/contact" },
          ],
          legal: [
            { label: "Privacy Policy", href: "/legal/privacy" },
            { label: "Terms of Service", href: "/legal/terms" },
            { label: "Cookie Policy", href: "/legal/cookies" },
            { label: "Security", href: "/security" },
          ],
          support: [
            { label: "Help Center", href: "https://help.spineworkspace.com", external: true },
            { label: "Community", href: "https://community.spineworkspace.com", external: true },
            { label: "Status", href: "/status" },
          ],
        };

  // Determine brand assets path
  const brandPath = siteKind === "firm" ? "/brand/integratewise" : "/brand/spineworkspace";

  return (
    <footer className="bg-[#100f0d] border-t border-[#2a2825]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Logo and Description */}
          <div className="col-span-2 md:col-span-1">
            <img
              src={`${brandPath}/logo.svg`}
              alt={siteKind === "firm" ? "IntegrateWise" : "Spine Workspace"}
              className="h-8 w-auto mb-4"
            />
            <p className="text-sm text-[#a09a90] leading-relaxed">
              {siteKind === "firm"
                ? "The Self-Organizing Workspace"
                : "One Workbench for All Your Work"}
            </p>
            <div className="flex space-x-4 mt-6">
              {/* Social Links */}
              <a
                href="https://twitter.com/integratewise"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                aria-label="Twitter"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com/company/integratewise"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                aria-label="LinkedIn"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
              <a
                href="https://github.com/integratewise"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                aria-label="GitHub"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 2.668-2.797 5.576-5.534 5.929.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#f5efe6] mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#f5efe6] mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#f5efe6] mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Support Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#f5efe6] mb-4">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h3 className="text-sm font-semibold text-[#f5efe6] mb-4 mt-6">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#2a2825]">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-sm text-[#a09a90]">
              &copy; {new Date().getFullYear()} IntegrateWise. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                href="/legal/privacy"
                className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/legal/terms"
                className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/legal/cookies"
                className="text-sm text-[#a09a90] hover:text-[#f5efe6] transition-colors"
              >
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
