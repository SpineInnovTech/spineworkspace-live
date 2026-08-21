"use client";

import Link from "next/link";
import { ArrowRight, ArrowLeft, Users, Briefcase, DollarSign, Code, BookOpen, Headphones, Package, ShoppingCart, Wrench, TrendingUp, UserCheck, Settings, Telescope, ExternalLink } from "lucide-react";
import { PublicSolution, PUBLIC_SOLUTIONS } from "@/lib/solution-taxonomy";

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
  sparkles: Sparkles,
  cloud: Package,
  settings: Settings,
  telescope: Telescope,
};

const roleExamples: Record<string, { before: string[]; after: string[] }> = {
  "customer-success": {
    before: [
      "Open CRM to check account health",
      "Open Support to review tickets",
      "Open Billing to check invoices",
      "Open Email to review conversations",
      "Open Analytics to check usage",
      "Try to piece together the full picture",
    ],
    after: [
      "Open the account in your workbench",
      "See health score, open tickets, overdue invoices, recent conversations, upcoming renewals, team commitments",
      "All in one place. Ready to act.",
    ],
  },
  finance: {
    before: [
      "Open accounting system for invoices",
      "Open CRM for customer context",
      "Open support for billing issues",
      "Open email for payment confirmations",
      "Reconcile manually across systems",
    ],
    after: [
      "Open the financial overview in your workbench",
      "See all invoices, payments, disputes, and customer context together",
      "Twin identifies overdue items and suggests follow-ups",
      "Reconciliation happens automatically",
    ],
  },
  "product-engineering": {
    before: [
      "Open project management for tasks",
      "Open GitHub for code",
      "Open CRM for feature requests",
      "Open support for bug reports",
      "Open analytics for usage data",
      "Try to connect all the dots",
    ],
    after: [
      "Open the project in your workbench",
      "See tasks, code references, feature requests, bug reports, and usage data together",
      "Twin identifies dependencies and suggests prioritization",
      "Track progress from one place",
    ],
  },
  founders: {
    before: [
      "Open 10 different dashboards",
      "Ask each team for updates",
      "Try to connect dots manually",
      "Wonder what you're missing",
      "Make decisions with incomplete information",
    ],
    after: [
      "Open your executive workbench",
      "See what changed overnight, what needs your attention, what's at risk, what's blocked, what commitments are due",
      "Twin explains why each item matters and what the impact could be",
      "Make decisions with the full picture",
    ],
  },
  "customer-support": {
    before: [
      "Open support system for tickets",
      "Open CRM for customer history",
      "Open email for previous conversations",
      "Open knowledge base for solutions",
      "Try to understand the full context",
    ],
    after: [
      "Open the ticket in your workbench",
      "See customer history, previous conversations, knowledge base articles, and related tickets together",
      "Twin suggests relevant solutions and next steps",
      "Resolve issues faster with complete context",
    ],
  },
  "revops": {
    before: [
      "Open CRM for pipeline",
      "Open accounting for revenue",
      "Open support for customer issues",
      "Open email for communications",
      "Try to connect revenue signals across systems",
    ],
    after: [
      "Open the revenue overview in your workbench",
      "See pipeline, revenue, customer issues, and communications together",
      "Twin identifies risks and opportunities automatically",
      "Get a complete picture of your revenue operations",
    ],
  },
  operations: {
    before: [
      "Open project management for delivery",
      "Open CRM for customer context",
      "Open support for issues",
      "Open finance for budgets",
      "Try to track everything manually",
    ],
    after: [
      "Open the operations workbench",
      "See delivery status, customer context, issues, and budgets together",
      "Twin flags potential problems before they become escalations",
      "Manage operations proactively",
    ],
  },
  saas: {
    before: [
      "Open CRM for customer data",
      "Open billing for subscriptions",
      "Open support for tickets",
      "Open analytics for usage",
      "Try to understand customer health across systems",
    ],
    after: [
      "Open the SaaS workbench",
      "See customer data, subscriptions, tickets, and usage together",
      "Twin identifies renewal risks and expansion opportunities",
      "Manage your SaaS business more effectively",
    ],
  },
  services: {
    before: [
      "Open project management for engagements",
      "Open CRM for client data",
      "Open billing for time tracking",
      "Open email for communications",
      "Try to track everything manually",
    ],
    after: [
      "Open the services workbench",
      "See engagements, client data, time tracking, and communications together",
      "Twin helps you manage utilization and delivery",
      "Get a complete picture of your services business",
    ],
  },
};

// Import Sparkles for fallback
import { Sparkles } from "lucide-react";

interface SolutionPageProps {
  solution: PublicSolution;
}

export function SolutionPage({ solution }: SolutionPageProps) {
  const Icon = iconMap[solution.icon] || Users;
  const examples = roleExamples[solution.id] || roleExamples["customer-success"];

  return (
    <>
      {/* Hero */}
      <section className="py-20 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Link */}
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-[#a89f91] text-sm font-medium hover:text-[#f5efe6] transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            All Solutions
          </Link>

          {/* Headline */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-[#d4a574]/10 flex items-center justify-center">
              <Icon className="w-6 h-6 text-[#d4a574]" />
            </div>
            <div>
              <div className="text-[#d4a574] text-sm font-bold uppercase tracking-wider mb-2">
                {solution.group === "function" ? "Function" : solution.group === "industry" ? "Industry" : "Role"}
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
                {solution.name}
              </h1>
            </div>
          </div>

          {/* Description */}
          <p className="text-xl text-[#a89f91] leading-relaxed">
            {solution.description}
          </p>

          {/* CTA with Workbench Login */}
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <Link
              href={solution.workbenchUrl || "https://activation.spineworkspace.com"}
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
            >
              Open {solution.name} Workbench
              <ExternalLink className="ml-2 w-5 h-5" />
            </Link>
            <Link
              href="https://activation.spineworkspace.com"
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg border border-[#d4a574]/30 text-[#f5efe6] font-medium text-lg hover:bg-[#d4a574]/10 transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Before/After */}
      <section className="py-20 sm:py-24 bg-[#100f0d] border-t border-b border-[rgba(255,248,235,0.04)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
              This is how work changes.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Before */}
            <div className="p-8 rounded-2xl bg-[#c47070]/10 border border-[#c47070]/20">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-[#c47070]" />
                <span className="text-[#c47070] font-bold text-sm uppercase tracking-wider">
                  BEFORE: THE OLD WAY
                </span>
              </div>
              <div className="space-y-3">
                {examples.before.map((item, index) => (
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
              <div className="space-y-3">
                {examples.after.map((item, index) => (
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
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
              What you get with {solution.name}.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#7a9e8b]/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-[#7a9e8b]" />
              </div>
              <h3 className="text-lg font-bold text-[#f5efe6] mb-2">One View of Everything</h3>
              <p className="text-[#a89f91] text-sm leading-relaxed">
                All information from your connected tools, assembled automatically in one place.
              </p>
            </div>
            
            <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#d4a574]/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-[#d4a574]" />
              </div>
              <h3 className="text-lg font-bold text-[#f5efe6] mb-2">AI That Understands</h3>
              <p className="text-[#a89f91] text-sm leading-relaxed">
                Your assistant already knows the context and can help you prepare, analyze, and act.
              </p>
            </div>
            
            <div className="p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#8ec7e8]/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-[#8ec7e8]" />
              </div>
              <h3 className="text-lg font-bold text-[#f5efe6] mb-2">Work From One Place</h3>
              <p className="text-[#a89f91] text-sm leading-relaxed">
                Take action, update records, reply to messages - all from the workbench.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Solutions */}
      <section className="py-20 sm:py-24 bg-[#100f0d] border-t border-[rgba(255,248,235,0.04)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
              Related Solutions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PUBLIC_SOLUTIONS.filter((s) => s.id !== solution.id && s.group === solution.group)
              .slice(0, 3)
              .map((relatedSolution) => {
                const RelatedIcon = iconMap[relatedSolution.icon] || Users;
                return (
                  <Link
                    key={relatedSolution.id}
                    href={`/solutions/${relatedSolution.id}`}
                    className="group block p-6 rounded-xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] hover:border-[#d4a574]/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[#d4a574]/10 flex items-center justify-center group-hover:bg-[#d4a574]/20 transition-colors">
                        <RelatedIcon className="w-5 h-5 text-[#d4a574]" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-[#f5efe6] group-hover:text-[#d4a574] transition-colors">
                          {relatedSolution.name}
                        </h3>
                        <p className="text-[#a89f91] text-sm mt-1">{relatedSolution.description}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-[#d4a574] text-sm font-medium">
                      Learn more
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Ready to transform {solution.name}?
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto leading-relaxed">
            Open the workbench and start working differently today.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={solution.workbenchUrl || "https://activation.spineworkspace.com"}
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg bg-[#d4a574] text-black font-bold text-lg hover:bg-[#d4a574]/90 transition-colors shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
            >
              Open {solution.name} Workbench
              <ExternalLink className="ml-2 w-5 h-5" />
            </Link>
            <Link
              href="https://activation.spineworkspace.com"
              className="inline-flex items-center justify-center px-8 py-4 rounded-lg border border-[#d4a574]/30 text-[#f5efe6] font-medium text-lg hover:bg-[#d4a574]/10 transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
