"use client";

import {
  Search,
  RefreshCw,
  Copy,
  CheckCircle,
  MessageSquare,
  Calendar,
  FileText,
  Users,
  DollarSign,
  BarChart3,
} from "lucide-react";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

const tools = [
  { name: "CRM", icon: Users },
  { name: "Email", icon: MessageSquare },
  { name: "Calendar", icon: Calendar },
  { name: "Chat", icon: MessageSquare },
  { name: "Documents", icon: FileText },
  { name: "Support", icon: MessageSquare },
  { name: "Billing", icon: DollarSign },
  { name: "Projects", icon: BarChart3 },
  { name: "Engineering", icon: CheckCircle },
];

const painPoints = [
  { icon: Search, text: "Searching for context" },
  { icon: RefreshCw, text: "Switching between apps" },
  { icon: Copy, text: "Copying information" },
  { icon: CheckCircle, text: "Checking if it worked" },
  { icon: MessageSquare, text: "Re-explaining to AI" },
  { icon: Users, text: "Asking colleagues" },
];

export function ProblemSection() {
  return (
    <section className="py-20 sm:py-32 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Section Label */}
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6b6358] px-4 py-1 rounded-full bg-[rgba(255,248,235,0.03)] border border-[rgba(255,248,235,0.06)] mb-6">
          THE PROBLEM
        </div>

        {/* Headline */}
        <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
          Every tool knows part of the story.
          <br />
          <span className="text-[#a89f91]">Nobody knows the whole story.</span>
        </h2>

        {/* Description */}
        <p className="mt-6 text-lg sm:text-xl text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
          {MARKETING_POSITIONING.problemStatement}
        </p>

        {/* Tools Grid */}
        <div className="mt-12">
          <p className="text-sm text-[#6b6358] mb-6">The tools you already use:</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
            {tools.map((tool) => (
              <div
                key={tool.name}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors"
              >
                <tool.icon className="w-5 h-5 text-[#a89f91]" />
                <span className="text-xs text-[#a89f91] font-mono">{tool.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pain Points */}
        <div className="mt-16">
          <p className="text-sm text-[#6b6358] mb-6">This means you spend your time:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {painPoints.map((point, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#c47070]/10 border border-[#c47070]/20 text-[#c47070] text-sm font-medium"
              >
                <point.icon className="w-4 h-4" />
                <span>{point.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Insight */}
        <div className="mt-16 inline-flex items-center gap-2 text-sm font-mono text-[#d4a574] px-6 py-3 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
          <span className="w-2 h-2 rounded-full bg-[#d4a574] animate-pulse" />
          The tools aren&apos;t the problem. The space between them is where work dies.
        </div>
      </div>
    </section>
  );
}
