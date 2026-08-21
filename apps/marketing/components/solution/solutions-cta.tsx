"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SolutionsCTA() {
  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-12 sm:p-16 rounded-3xl bg-gradient-to-br from-[#d4a574]/10 to-[#7a9e8b]/10 border border-[#d4a574]/20 text-center">
          {/* Icon */}
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#d4a574] to-[#b8834a] flex items-center justify-center mb-8 shadow-[0_8px_40px_rgba(212,165,116,0.3)]">
            <span className="text-black text-2xl font-bold">S</span>
          </div>

          {/* Headline */}
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Ready to transform how your team works?
          </h2>

          {/* Description */}
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
            One workbench. All your tools. Every role working from the same context.
            Start your free trial today.
          </p>

          {/* CTA */}
          <div className="mt-10">
            <Link
              href="https://activation.spineworkspace.com"
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
            >
              Start Free Trial
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
