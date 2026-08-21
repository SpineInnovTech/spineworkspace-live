"use client";

import { ShieldCheck, Lock, CheckCircle, RefreshCw } from "lucide-react";

export function TrustSection() {
  const trustPoints = [
    {
      icon: ShieldCheck,
      title: "Your Data Stays Safe",
      description:
        "We never ask for your passwords or credentials in the browser. Your connections are secured server-side, where they belong.",
      color: "#7a9e8b",
    },
    {
      icon: Lock,
      title: "You Stay in Control",
      description:
        "Important actions don't happen automatically. You review. You approve. The system executes. That's the guarantee.",
      color: "#d4a574",
    },
    {
      icon: CheckCircle,
      title: "You Know It Actually Worked",
      description:
        "No more crossing your fingers after clicking send. The system verifies every action completed successfully in your underlying tools before marking it done.",
      color: "#8ec7e8",
    },
    {
      icon: RefreshCw,
      title: "Work Continues Where You Left Off",
      description:
        "Verified outcomes flow back into the workbench. The next person (or you tomorrow) picks up exactly where things left off.",
      color: "#b9ee72",
    },
  ];

  return (
    <section className="py-20 sm:py-32 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Label */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
            TRUST & SAFETY
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Built for trust from the ground up.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            Your data, your control, your peace of mind.
          </p>
        </div>

        {/* Trust Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trustPoints.map((point, index) => (
            <div
              key={index}
              className="p-8 rounded-2xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[color:var(--color)]/10 flex items-center justify-center">
                  <point.icon
                    className="w-6 h-6 text-[color:var(--color)]"
                    style={{ color: point.color }}
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#f5efe6] mb-3">
                    {point.title}
                  </h3>
                  <p className="text-[#a89f91] text-sm leading-relaxed">
                    {point.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Security Badge */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-4 px-8 py-6 rounded-2xl bg-gradient-to-r from-[#d4a574]/10 to-[#7a9e8b]/10 border border-[#d4a574]/20">
            <ShieldCheck className="w-8 h-8 text-[#d4a574]" />
            <div className="text-left">
              <div className="text-[#f5efe6] font-bold text-sm">
                ENTERPRISE-GRADE SECURITY
              </div>
              <div className="text-[#a89f91] text-xs">
                SOC 2 Type II • Zero Trust • End-to-End Encryption
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
