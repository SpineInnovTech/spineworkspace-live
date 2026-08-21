"use client";

import Link from "next/link";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/solutions", label: "Solutions" },
    { href: "/platform", label: "Platform" },
    { href: "/pricing", label: "Pricing" },
    { href: "/contact", label: "Contact" },
  ];

  const resources = [
    { href: "/docs", label: "Documentation" },
    { href: "/blog", label: "Blog" },
    { href: "/changelog", label: "Changelog" },
    { href: MARKETING_POSITIONING.marketplace.pluginUrl, label: "Plugin Marketplace" },
    { href: MARKETING_POSITIONING.marketplace.mcpUrl, label: "MCP Marketplace" },
  ];

  const company = [
    { href: "/about", label: "About" },
    { href: "/careers", label: "Careers" },
    { href: "/press", label: "Press" },
  ];

  return (
    <footer className="border-t border-[rgba(255,248,235,0.06)] bg-[#0b0a09] py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded bg-gradient-to-br from-[#d4a574] via-[#b8834a] to-[#8b6239] flex items-center justify-center shadow-[0_2px_12px_rgba(212,165,116,0.25)]">
                <span className="font-bold text-black text-sm">S</span>
              </div>
              <div>
                <span className="font-bold tracking-tight text-[#f5efe6] text-base">
                  {MARKETING_POSITIONING.productName}
                </span>
              </div>
            </Link>
            <p className="text-[#a89f91] text-sm leading-relaxed">
              {MARKETING_POSITIONING.tagline}
            </p>
            <p className="text-[#6b6358] text-xs mt-4">
              © {currentYear} {MARKETING_POSITIONING.companyName} Inc.
              <br />
              All rights reserved.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[#f5efe6] font-bold text-sm uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#a89f91] text-sm hover:text-[#f5efe6] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[#f5efe6] font-bold text-sm uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-3">
              {resources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#a89f91] text-sm hover:text-[#f5efe6] transition-colors"
                    target={link.href.startsWith("http") ? "_blank" : "_self"}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-[#f5efe6] font-bold text-sm uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#a89f91] text-sm hover:text-[#f5efe6] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[rgba(255,248,235,0.06)] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[#6b6358] text-xs">
            <Link href="/privacy" className="hover:text-[#a89f91] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#a89f91] transition-colors">
              Terms of Service
            </Link>
            <Link href="/status" className="hover:text-[#a89f91] transition-colors">
              System Status
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="https://twitter.com/integratewise"
              className="text-[#6b6358] hover:text-[#a89f91] transition-colors"
              aria-label="Twitter"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </Link>
            <Link
              href="https://linkedin.com/company/integratewise"
              className="text-[#6b6358] hover:text-[#a89f91] transition-colors"
              aria-label="LinkedIn"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
