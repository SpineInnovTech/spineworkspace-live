"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PlatformCTA() {
  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-12 sm:p-16 rounded-3xl bg-gradient-to-br from-[#7a9e8b]/10 to-[#d4a574]/10 border border-[#d4a574]/20 text-center">
          {/* Headline */}
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Experience the platform.
          </h2>

          {/* Description */}
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
            Connect your tools. Assemble your context. Start working from one place.
            See what the platform can do for your team.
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
