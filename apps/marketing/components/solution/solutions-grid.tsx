"use client";

import Link from "next/link";
import { ArrowRight, Users, Briefcase, DollarSign, Code, BookOpen, Headphones, Package, ShoppingCart, Wrench, TrendingUp, UserCheck, Settings, Telescope } from "lucide-react";
import { PUBLIC_SOLUTIONS, SOLUTION_GROUPS, getSolutionsByGroup } from "@/lib/solution-taxonomy";

const groupIcons: Record<string, any> = {
  function: Users,
  industry: Briefcase,
  role: UserCheck,
};

const iconMap: Record<string, any> = {
  "customer-success": UserCheck,
  finance: DollarSign,
  "product-engineering": Code,
  "memory-and-knowledge": BookOpen,
  "customer-support": Headphones,
  individual: Users,
  saas: Package,
  services: Wrench,
  manufacturing: Package,
  retail: ShoppingCart,
  "professional-services": Briefcase,
  "finance-industry": TrendingUp,
  founders: Telescope,
  revops: Settings,
  operations: Wrench,
  "finance-leaders": DollarSign,
  "truck": Package,
  "dollar": DollarSign,
  "user": Users,
  "code": Code,
  "book-open": BookOpen,
  "headphones": Headphones,
  chart: TrendingUp,
  sparkles: Package,
  cloud: Package,
  settings: Settings,
  telescope: Telescope,
};

export function SolutionsGrid() {
  const [activeGroup, setActiveGroup] = useState<"function" | "industry" | "role">("function");
  const solutions = getSolutionsByGroup(activeGroup);

  return (
    <section id="solutions" className="py-20 sm:py-32 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Find your solution.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            See how Spine Workspace transforms work for every role and function.
            Click any solution to open its dedicated workbench.
          </p>
        </div>

        {/* Group Tabs */}
        <div className="flex justify-center gap-4 mb-12 flex-wrap">
          {SOLUTION_GROUPS.map((group) => {
            const Icon = groupIcons[group.id];
            return (
              <button
                key={group.id}
                onClick={() => setActiveGroup(group.id as "function" | "industry" | "role")}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeGroup === group.id
                    ? "bg-[#d4a574] text-black shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
                    : "bg-[rgba(255,248,235,0.02)] text-[#a89f91] border border-[rgba(255,248,235,0.06)] hover:text-[#f5efe6]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Solutions Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {solutions.map((solution) => {
            const Icon = iconMap[solution.icon] || Users;
            const GroupIcon = groupIcons[solution.group];

            return (
              <Link
                key={solution.id}
                href={`/solutions/${solution.id}`}
                className="group block p-6 rounded-2xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] hover:border-[#d4a574]/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#d4a574]/10 flex items-center justify-center group-hover:bg-[#d4a574]/20 transition-colors">
                      <Icon className="w-5 h-5 text-[#d4a574]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#f5efe6] group-hover:text-[#d4a574] transition-colors">
                        {solution.name}
                      </h3>
                      <p className="text-[#a89f91] text-sm mt-1">{solution.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#6b6358] font-mono uppercase tracking-wider">
                    <GroupIcon className="w-3 h-3" />
                    {SOLUTION_GROUPS.find((g) => g.id === solution.group)?.label}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-[#d4a574] text-sm font-medium">
                    Open Workbench
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                  {solution.workbenchUrl && (
                    <span className="text-xs text-[#6b6358] font-mono">
                      Direct Login
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            href="https://activation.spineworkspace.com"
            className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
          >
            Start Free Trial
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// Add useState import
import { useState } from "react";
