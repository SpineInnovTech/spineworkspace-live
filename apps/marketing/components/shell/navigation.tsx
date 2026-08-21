"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function Navigation() {
  return (
    <header className="sticky top-0 z-50 bg-[#0b0a09]/90 backdrop-blur-md border-b border-[rgba(255,248,235,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-[#d4a574] via-[#b8834a] to-[#8b6239] flex items-center justify-center shadow-[0_2px_12px_rgba(212,165,116,0.25)]">
              <span className="font-bold text-black text-sm">S</span>
            </div>
            <div>
              <span className="font-bold tracking-tight text-[#f5efe6] text-base">
                {MARKETING_POSITIONING.productName}
              </span>
              <span className="text-xs text-[#a89f91] ml-2 hidden sm:inline">
                by {MARKETING_POSITIONING.companyName}
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <Link
              href="#how-it-works"
              className="text-[#a89f91] hover:text-[#f5efe6] transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/solutions"
              className="text-[#a89f91] hover:text-[#f5efe6] transition-colors"
            >
              Solutions
            </Link>
            <Link
              href="/platform"
              className="text-[#a89f91] hover:text-[#f5efe6] transition-colors"
            >
              Platform
            </Link>
            <Link
              href="/pricing"
              className="text-[#a89f91] hover:text-[#f5efe6] transition-colors"
            >
              Pricing
            </Link>
          </nav>

          {/* CTAs */}
          <div className="flex items-center gap-3">
            <Link
              href="https://auth.spineworkspace.com"
              className="px-4 py-2 rounded border border-[#d4a574]/30 text-[#f5efe6] text-xs font-medium hover:bg-[#d4a574]/10 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href={MARKETING_POSITIONING.access.href}
              className="px-4 py-2 rounded bg-[#d4a574] text-black text-xs font-bold hover:bg-[#d4a574]/90 transition-colors shadow-[0_2px_12px_rgba(212,165,116,0.25)]"
            >
              {MARKETING_POSITIONING.cta.primary}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
