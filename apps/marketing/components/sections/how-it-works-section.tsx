"use client";

import { Check, Sparkles } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Connect Your Tools",
      description:
        "No migration. No replacement. Just connect the systems your team already uses. Once connected, you never have to log into them separately again to understand what's happening.",
      icon: "🔗",
    },
    {
      number: "02",
      title: "Open Your Workbench",
      description:
        "See all your work from all tools in one place. The workbench assembles everything you need automatically, based on what you're working on.",
      icon: "📋",
    },
    {
      number: "03",
      title: "Work From One Surface",
      description:
        "Reply to emails, update records, take actions - all from the workbench. Even if the action happens in another tool, you do it from one place.",
      icon: "✍️",
    },
    {
      number: "04",
      title: "Let AI Help You",
      description:
        "Your assistant already understands the context and can prepare summaries, identify what needs attention, draft responses, and suggest next steps - all based on your actual work.",
      icon: "🤖",
    },
  ];

  const benefits = [
    "No more morning reconstruction - open and start doing",
    "No more app switching - everything in one place",
    "No more context hunting - it's already assembled",
    "No more wondering if it worked - actions verify automatically",
    "No more explaining to AI - it already knows your context",
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-32 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Label */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
            HOW IT WORKS
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            From tool-hopping to work-doing.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            The simple, powerful way to work without the switching.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative p-8 rounded-2xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors group"
            >
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full bg-[#d4a574] flex items-center justify-center text-black font-bold text-sm shadow-[0_4px_24px_rgba(212,165,116,0.3)]">
                {step.number}
              </div>
              <div className="pt-4">
                <h3 className="text-xl font-bold text-[#f5efe6] mb-3 flex items-center gap-2">
                  <span className="text-2xl">{step.icon}</span>
                  {step.title}
                </h3>
                <p className="text-[#a89f91] text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Benefits Grid */}
        <div className="text-center">
          <p className="text-sm text-[#6b6358] mb-6">What you get:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#7a9e8b]/10 border border-[#7a9e8b]/20 text-[#7a9e8b] text-sm font-medium"
              >
                <Check className="w-4 h-4" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Flow */}
        <div className="mt-20 flex justify-center">
          <div className="flex items-center gap-4 text-[#6b6358]">
            <div className="flex items-center gap-2">
              <div className="grid grid-cols-3 gap-1">
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
                <div className="w-3 h-3 rounded-full bg-[#d4a574]" />
              </div>
              <span className="text-sm">Your tools</span>
            </div>
            <ArrowRight className="w-6 h-6 text-[#d4a574]" />
            <div className="p-4 rounded-lg bg-[#d4a574]/10 border border-[#d4a574]/20">
              <span className="text-sm font-medium text-[#f5efe6]">One Workbench</span>
            </div>
            <ArrowRight className="w-6 h-6 text-[#d4a574]" />
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#7a9e8b]" />
              <span className="text-sm">Work gets done</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Import ArrowRight for the visual flow
import { ArrowRight } from "lucide-react";
