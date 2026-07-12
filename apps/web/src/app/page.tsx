"use client";

import Link from "next/link";
import { ArrowRight, Zap, Database, Brain, Shield, Layers, Globe } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Hero */}
      <section className="px-6 py-20 text-center">
        <h1 className="text-[48px] font-bold text-[#1F2937] leading-tight tracking-tight mb-4">
          One click to make tools<br />and AI work for humans
        </h1>
        <p className="text-[18px] text-[#6B7280] max-w-xl mx-auto mb-8 leading-relaxed">
          Connect your tools, unify your data into a single source of truth, and let AI help without taking over.
        </p>
        <Link
          href="/leads"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] text-white text-[16px] font-medium rounded-lg hover:bg-[#1D4ED8] transition-colors"
        >
          Get Started
          <ArrowRight className="w-5 h-5" />
        </Link>
      </section>

      {/* Features Grid */}
      <section className="px-6 pb-20">
        <div className="max-w-5xl mx-auto grid grid-cols-3 gap-5">
          {[
            { icon: Zap, title: "Connect", desc: "One-click OAuth for Salesforce, HubSpot, Slack, Jira, and more." },
            { icon: Database, title: "Hydrate", desc: "Build a living spine — unified entities, relationships, and timeline." },
            { icon: Layers, title: "Work", desc: "One workbench for all your tools. No tab switching. No context loss." },
            { icon: Brain, title: "AI Assist", desc: "Ambient AI that proposes, never executes. Human decides, always." },
            { icon: Shield, title: "AI Workbench", desc: "Separate management surface for AI operations. Human-controlled." },
            { icon: Globe, title: "Ecosystem", desc: "Capability fabric for knowledge sharing and cross-app intelligence." },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white border border-[#E5E7EB] rounded-xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-150"
            >
              <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-[#2563EB]" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#1F2937] mb-2">{feature.title}</h3>
              <p className="text-[14px] text-[#6B7280] leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E7EB] py-8 px-6 text-center">
        <p className="text-[13px] text-[#9CA3AF]">
          IntegrateWise Continuity Bridge v2.0 — Context you own. AI you rent. Approval in between.
        </p>
      </footer>
    </div>
  );
}
