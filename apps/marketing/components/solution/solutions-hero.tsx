"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SolutionsHero() {
  return (
    <section className="py-20 sm:py-32 text-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20 mb-6">
          SOLUTIONS
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl font-bold text-[#f5efe6] leading-tight tracking-tight">
          One workbench.
          <br />
          <span className="text-[#a89f91]">Every role sees what they need.</span>
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-xl text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
          Sales, Customer Success, Finance, Engineering, Operations - each role
          gets the information they need from all connected tools, in one place.
        </p>

        {/* CTA */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="https://activation.spineworkspace.com"
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
          >
            Start Free
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
          <a
            href="#solutions"
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg border border-[#d4a574]/30 text-[#f5efe6] font-medium text-lg hover:bg-[#d4a574]/10 transition-colors"
          >
            Explore Solutions
          </a>
        </div>
      </div>
    </section>
  );
}
