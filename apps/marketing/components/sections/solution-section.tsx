"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

export function SolutionSection() {
  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Section Label */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#7a9e8b] px-4 py-1 rounded-full bg-[#7a9e8b]/10 border border-[#7a9e8b]/20 mb-6">
          THE SOLUTION
        </div>

        {/* Headline */}
        <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
          One workbench.
          <br />
          <span className="text-[#a89f91]">All your tools. The work assembled for you.</span>
        </h2>

        {/* Description */}
        <p className="mt-6 text-lg sm:text-xl text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
          {MARKETING_POSITIONING.solutionStatement}
        </p>

        {/* Visual Representation */}
        <div className="mt-16 relative">
          <div className="mx-auto max-w-2xl relative">
            {/* Workbench Surface */}
            <div className="relative z-10 p-8 rounded-2xl bg-gradient-to-br from-[#171513] to-[#211e1b] border border-[#d4a574]/20 shadow-[0_8px_40px_rgba(212,165,116,0.1)]">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-16 h-8 rounded-full bg-[#d4a574] flex items-center justify-center shadow-[0_4px_24px_rgba(212,165,116,0.3)]">
                <span className="text-black text-xs font-bold">ONE</span>
              </div>
              
              {/* Workbench Content */}
              <div className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)]">
                    <div className="w-3 h-3 rounded-full bg-[#7a9e8b]" />
                    <span className="text-[#f5efe6] text-sm">Customer Context</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)]">
                    <div className="w-3 h-3 rounded-full bg-[#7a9e8b]" />
                    <span className="text-[#f5efe6] text-sm">Conversations</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)]">
                    <div className="w-3 h-3 rounded-full bg-[#7a9e8b]" />
                    <span className="text-[#f5efe6] text-sm">Documents & Files</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)]">
                    <div className="w-3 h-3 rounded-full bg-[#7a9e8b]" />
                    <span className="text-[#f5efe6] text-sm">Actions & Next Steps</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Tool Icons */}
            <div className="absolute inset-0 z-0 flex items-center justify-center">
              <div className="relative w-full h-full">
                {[
                  { top: "20%", left: "10%", name: "CRM" },
                  { top: "20%", right: "10%", name: "Email" },
                  { top: "60%", left: "5%", name: "Support" },
                  { top: "60%", right: "5%", name: "Billing" },
                  { bottom: "20%", left: "15%", name: "Chat" },
                  { bottom: "20%", right: "15%", name: "Docs" },
                ].map((pos, index) => (
                  <div
                    key={index}
                    className={`absolute ${pos.top} ${pos.left} px-3 py-1.5 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20 text-[#d4a574] text-xs font-mono backdrop-blur-sm`}
                    style={{ top: pos.top, left: pos.left }}
                  >
                    {pos.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Value Props */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#7a9e8b]/10 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 text-[#7a9e8b]" />
            </div>
            <h3 className="text-lg font-bold text-[#f5efe6] mb-2">No more app switching</h3>
            <p className="text-[#a89f91] text-sm leading-relaxed">
              Everything you need is in one place. Open one workbench instead of ten applications.
            </p>
          </div>
          
          <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#d4a574]/10 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 text-[#d4a574]" />
            </div>
            <h3 className="text-lg font-bold text-[#f5efe6] mb-2">Context assembled for you</h3>
            <p className="text-[#a89f91] text-sm leading-relaxed">
              The workbench already has the full picture. No more detective work to understand what&apos;s happening.
            </p>
          </div>
          
          <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#8ec7e8]/10 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 text-[#8ec7e8]" />
            </div>
            <h3 className="text-lg font-bold text-[#f5efe6] mb-2">Work from one surface</h3>
            <p className="text-[#a89f91] text-sm leading-relaxed">
              Reply to emails, update records, take actions - all from the workbench. No more jumping between tools.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16">
          <Link
            href={MARKETING_POSITIONING.access.href}
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
          >
            {MARKETING_POSITIONING.cta.primary}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
