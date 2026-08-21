"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function HeroSection() {
  return (
    <section className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20">
      <div className="max-w-4xl mx-auto text-center">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20 mb-6">
          <span className="w-2 h-2 rounded-full bg-[#d4a574] animate-pulse" />
          {MARKETING_POSITIONING.category}
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#f5efe6] leading-tight tracking-tight">
          {MARKETING_POSITIONING.heroHeadline}
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-xl sm:text-2xl text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
          {MARKETING_POSITIONING.heroSubheadline}
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={MARKETING_POSITIONING.access.href}
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
          >
            {MARKETING_POSITIONING.cta.primary}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg border border-[#d4a574]/30 text-[#f5efe6] font-medium text-lg hover:bg-[#d4a574]/10 transition-colors"
          >
            {MARKETING_POSITIONING.cta.secondary}
          </a>
        </div>

        {/* Social Proof */}
        <div className="mt-16 flex items-center justify-center gap-8 text-sm text-[#6b6358]">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#7a9e8b]" />
            <span>Trusted by operational teams</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#7a9e8b]" />
            <span>One workbench, all your tools</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#7a9e8b]" />
            <span>No more app switching</span>
          </div>
        </div>
      </div>
    </section>
  );
}
