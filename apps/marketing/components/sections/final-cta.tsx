"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function FinalCTA() {
  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Section Label */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20 mb-6">
          READY TO START?
        </div>

        {/* Headline */}
        <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
          Your tools already contain the work.
          <br />
          <span className="text-[#a89f91]">Spine Workspace turns it into action.</span>
        </h2>

        {/* Description */}
        <p className="mt-6 text-lg text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
          Stop switching tools. Start doing work. Experience the difference today.
        </p>

        {/* CTA */}
        <div className="mt-10">
          <Link
            href={MARKETING_POSITIONING.access.href}
            className="inline-flex items-center justify-center px-10 py-5 rounded-xl bg-[#d4a574] text-black font-bold text-xl hover:bg-[#d4a574]/90 transition-colors shadow-[0_8px_40px_rgba(212,165,116,0.3)]"
          >
            {MARKETING_POSITIONING.cta.primary}
            <ArrowRight className="ml-3 w-6 h-6" />
          </Link>
        </div>

        {/* Decorative Elements */}
        <div className="mt-16 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            {[...Array(20)].map((_, index) => {
              const size = Math.random() * 4 + 2;
              const opacity = Math.random() * 0.5 + 0.1;
              const left = `${Math.random() * 100}%`;
              const top = `${Math.random() * 100}%`;
              return (
                <div
                  key={index}
                  className="absolute rounded-full bg-[#d4a574]"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    left,
                    top,
                    opacity,
                    animation: `float ${Math.random() * 5 + 3}s linear infinite`,
                  }}
                />
              );
            })}
          </div>
          <style jsx>{`
            @keyframes float {
              0%,
              100% {
                transform: translateY(0px) rotate(0deg);
              }
              50% {
                transform: translateY(-20px) rotate(180deg);
              }
            }
          `}</style>
        </div>
      </div>
    </section>
  );
}
