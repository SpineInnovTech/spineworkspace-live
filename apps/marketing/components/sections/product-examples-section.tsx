"use client";

import { useState } from "react";
import { ArrowRight, User, Briefcase, DollarSign, MessageSquare, Calendar, FileText } from "lucide-react";

export function ProductExamplesSection() {
  const [activeExample, setActiveExample] = useState("customer");

  const examples = {
    customer: {
      title: "Customer Account",
      role: "Account Manager",
      before: [
        "Open CRM",
        "Check email",
        "Review support tickets",
        "Look at billing",
        "Scan project updates",
        "Ask colleagues for context",
        "Finally understand what's happening with Acme Corp",
      ],
      after: [
        "Open Acme Corp in workbench",
        "See everything that matters: health score, open issues, overdue invoices, recent conversations, upcoming renewals, team commitments",
        "All in one place. Ready to act.",
      ],
      icon: User,
    },
    refund: {
      title: "Refund Request",
      role: "Customer Support",
      before: [
        "Customer requests refund",
        "Open 5 systems to understand their history",
        "Manually check policy",
        "Draft response",
        "Hope you didn't miss something",
        "Follow up to verify it processed",
      ],
      after: [
        "Refund request appears in workbench",
        "See customer's full history, contract terms, previous issues, and refund policy automatically",
        "Twin drafts recommended response",
        "You review and approve",
        "System processes and confirms completion",
        "Everyone sees the outcome",
      ],
      icon: DollarSign,
    },
    founder: {
      title: "Executive Overview",
      role: "Founder/CEO",
      before: [
        "Start day",
        "Check 10 dashboards",
        "Ask teams for updates",
        "Try to connect dots between systems",
        "Wonder what you're missing",
        "Make decisions with incomplete information",
      ],
      after: [
        "Open your workbench",
        "See what changed overnight, what needs your attention, what's at risk, what's blocked, what commitments are due",
        "Twin explains why each item matters and what the impact could be",
        "Make decisions with the full picture",
      ],
      icon: Briefcase,
    },
  };

  const currentExample = examples[activeExample as keyof typeof examples];

  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Label */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
            REAL-WORLD EXAMPLES
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            See the difference in action.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            This is how work actually changes when you stop switching tools.
          </p>
        </div>

        {/* Example Selector */}
        <div className="flex justify-center gap-4 mb-12">
          {Object.entries(examples).map(([key, example]) => (
            <button
              key={key}
              onClick={() => setActiveExample(key)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                activeExample === key
                  ? "bg-[#d4a574] text-black shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
                  : "bg-[rgba(255,248,235,0.02)] text-[#a89f91] border border-[rgba(255,248,235,0.06)] hover:text-[#f5efe6]"
              }`}
            >
              <example.icon className="w-4 h-4" />
              {example.title}
            </button>
          ))}
        </div>

        {/* Example Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Before */}
          <div className="p-8 rounded-2xl bg-[#c47070]/10 border border-[#c47070]/20">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 rounded-full bg-[#c47070]" />
              <span className="text-[#c47070] font-bold text-sm uppercase tracking-wider">
                BEFORE: THE OLD WAY
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#f5efe6] mb-4">
              {currentExample.role}
            </h3>
            <div className="space-y-3">
              {currentExample.before.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-[#a89f91] text-sm"
                >
                  <span className="text-[#c47070] font-mono text-xs">{index + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* After */}
          <div className="p-8 rounded-2xl bg-[#7a9e8b]/10 border border-[#7a9e8b]/20">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 rounded-full bg-[#7a9e8b]" />
              <span className="text-[#7a9e8b] font-bold text-sm uppercase tracking-wider">
                AFTER: WITH SPINE WORKSPACE
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#f5efe6] mb-4">
              {currentExample.role}
            </h3>
            <div className="space-y-3">
              {currentExample.after.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-[#a89f91] text-sm"
                >
                  <span className="text-[#7a9e8b] font-mono text-xs">{index + 1}.</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Key Insight */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 text-lg font-medium text-[#d4a574] px-8 py-4 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
            <Sparkles className="w-5 h-5" />
            Same work. Half the time. Double the clarity.
          </div>
        </div>
      </div>
    </section>
  );
}

// Import Sparkles for the key insight
import { Sparkles } from "lucide-react";
