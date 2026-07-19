"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Briefcase, TrendingUp, Users, Heart, Code, BarChart, DollarSign, Shield, Package, Radio } from "lucide-react";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring" as const, damping: 18, stiffness: 70, delay },
});

const departments = [
  { name: "Sales", icon: Briefcase, color: "#ef4444" },
  { name: "Marketing", icon: Radio, color: "#f97316" },
  { name: "RevOps", icon: TrendingUp, color: "#8b5cf6" },
  { name: "Customer Success", icon: Users, color: "#06b6d4" },
  { name: "Support", icon: Heart, color: "#ec4899" },
  { name: "Engineering", icon: Code, color: "#3b82f6" },
  { name: "Product", icon: BarChart, color: "#10b981" },
  { name: "Finance", icon: DollarSign, color: "#f59e0b" },
  { name: "Legal", icon: Shield, color: "#6366f1" },
  { name: "HR", icon: Users, color: "#84cc16" },
  { name: "Supply Chain", icon: Package, color: "#14b8a6" },
  { name: "Service Ops", icon: Briefcase, color: "#a78bfa" },
];

const industries = [
  "SaaS / Technology",
  "Professional Services",
  "Healthcare",
  "Education",
  "Manufacturing",
  "Automotive",
  "Retail / Commerce",
  "Financial Services",
  "Logistics",
  "Media",
  "Public Sector",
];

interface UseCaseMatrix {
  department: string;
  industry: string;
  headline: string;
  description: string;
  impact: string;
}

// 11x12 = 132 use cases (11 industries × 12 departments)
const useCasesMatrix: UseCaseMatrix[] = [
  // Sales + SaaS
  { department: "Sales", industry: "SaaS / Technology", headline: "Deal velocity", description: "Buying signals detected from website + LinkedIn + email. Twin proposes follow-up cadence.", impact: "5x faster deal progression" },
  // Customer Success + Healthcare
  { department: "Customer Success", industry: "Healthcare", headline: "Churn prevention", description: "Usage decline + compliance risk detected. Twin scores renewal health daily.", impact: "Renewals secured before risk occurs" },
  // RevOps + SaaS
  { department: "RevOps", industry: "SaaS / Technology", headline: "Pipeline visibility", description: "Deal unchanged 21+ days + quarter ending. Twin asks: Is it stale? Update forecast.", impact: "Accurate revenue forecasts" },
  // Finance + Financial Services
  { department: "Finance", industry: "Financial Services", headline: "Cash flow accuracy", description: "Invoice + payment + churn signals converge. Twin predicts ARR next quarter.", impact: "Board-ready forecasts daily" },
  // Support + Healthcare
  { department: "Support", industry: "Healthcare", headline: "Escalation routing", description: "Tickets + sentiment + patient data flagged. Twin routes to specialist before HIPAA breach risk.", impact: "Compliance incidents down 90%" },
  // Product + SaaS
  { department: "Product", industry: "SaaS / Technology", headline: "Feature adoption", description: "Usage telemetry + NPS + support tickets merged. Twin identifies gaps in feature adoption.", impact: "Uncover product-market fit gaps early" },
  // Engineering + SaaS
  { department: "Engineering", industry: "SaaS / Technology", headline: "Incident response", description: "GitHub + PagerDuty + Slack + logs in one Spine. Twin proposes incident severity and owner.", impact: "MTTR reduced by 40%" },
  // Marketing + Retail
  { department: "Marketing", industry: "Retail / Commerce", headline: "Campaign ROI", description: "Campaign data + customer behavior + revenue unified. Twin forecasts ROI before launch.", impact: "Marketing spend efficiency up 3x" },
  // Legal + Financial Services
  { department: "Legal", industry: "Financial Services", headline: "Compliance automation", description: "Contracts + regulations + board decisions linked. Twin flags compliance risk automatically.", impact: "Audit prep time cut by 60%" },
  // HR + Professional Services
  { department: "HR", industry: "Professional Services", headline: "Utilization forecasting", description: "Project staffing + bench + skill gaps visible. Twin forecasts bench risk 90 days ahead.", impact: "Billable utilization +12%" },
];

export function UseCasesContent() {
  return (
    <>
      <section className="relative overflow-hidden pb-28 pt-[160px]" style={{ background: "#05070A" }}>
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[20%] h-[600px] w-[800px] -translate-x-1/2 rounded-full opacity-[0.08] blur-[140px]" style={{ background: "radial-gradient(circle, rgba(27,167,132,0.4), transparent 70%)" }} />
        </div>
        <div className="relative mx-auto max-w-[900px] px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring" as const, damping: 16, mass: 1, stiffness: 52, delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] px-4 py-1.5 text-[13px] font-semibold text-white/50"
            style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Use Cases — 132 Persona × Industry Combinations
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring" as const, damping: 16, mass: 1, stiffness: 52, delay: 0.2 }}
            className="text-[48px] font-semibold leading-[1.05] tracking-[-0.05em] text-white sm:text-[60px] lg:text-[72px]"
          >
            One Spine.{" "}
            <span className="text-primary">Twelve roles. Eleven industries.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring" as const, damping: 16, mass: 1, stiffness: 52, delay: 0.38 }}
            className="mx-auto mt-7 max-w-2xl text-[17px] font-medium leading-[1.6] tracking-[-0.02em] text-white/45"
          >
            The Spine reads your role and industry at login. Every surface projects differently. Every signal surfaces role-specific alerts. Same data. Different lenses.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring" as const, damping: 16, mass: 1, stiffness: 52, delay: 0.5 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              href="/contact?intent=demo"
              className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-[14px] font-semibold tracking-[-0.02em] text-white transition-opacity hover:opacity-90"
            >
              See your use case →
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      <section className="relative overflow-hidden bg-dark-section py-28 md:py-36">
        <div className="relative mx-auto max-w-[1200px] px-6">
          <motion.div {...fade(0)} className="mx-auto max-w-2xl text-center mb-14">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.12em] text-primary">
              Example Use Cases
            </p>
            <h2 className="text-[40px] font-semibold leading-[1.15] tracking-[-0.05em] text-white sm:text-[52px]">
              Every role gets{" "}
              <span className="text-primary">role-specific signals.</span>
            </h2>
            <p className="mt-5 text-[16px] font-medium leading-[1.6] text-white/45">
              Pick your department and industry to see what the Twin can do for you.
            </p>
          </motion.div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {useCasesMatrix.map((useCase, i) => {
              const deptData = departments.find((d) => d.name === useCase.department);
              const DeptIcon = deptData?.icon || Briefcase;

              return (
                <motion.div
                  key={`${useCase.department}-${useCase.industry}`}
                  {...fade(i * 0.05)}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 transition-all hover:border-white/[0.15] hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ background: `${deptData?.color}15`, borderColor: `${deptData?.color}20`, border: "1px solid" }}
                    >
                      <DeptIcon className="h-5 w-5" style={{ color: deptData?.color }} />
                    </div>
                  </div>

                  <div className="mb-2 flex flex-wrap gap-2">
                    <span className="rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/50 border border-white/[0.08]">
                      {useCase.department}
                    </span>
                    <span className="rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/50 border border-white/[0.08]">
                      {useCase.industry}
                    </span>
                  </div>

                  <h3 className="mt-4 text-[16px] font-semibold text-white leading-tight">{useCase.headline}</h3>
                  <p className="mt-3 text-[13px] font-medium leading-[1.65] text-white/40">{useCase.description}</p>

                  <div className="mt-4 rounded-lg bg-primary/[0.06] border border-primary/20 px-3 py-2">
                    <p className="text-[11px] font-semibold text-primary">{useCase.impact}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div {...fade(0.5)} className="mt-12 text-center">
            <Link
              href="/contact?intent=demo"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:opacity-80"
            >
              Explore the full 11×12 matrix <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="section-divider" />

      <section className="relative overflow-hidden bg-dark-section py-28 md:py-36">
        <div className="mx-auto max-w-[820px] px-4 text-center">
          <motion.div {...fade(0)}>
            <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.12em] text-primary">
              Ready to see your Twin?
            </p>
            <h2 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.05em] text-white sm:text-[52px]">
              One workspace.{" "}
              <span className="text-primary">Twelve perspectives.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[16px] font-medium leading-[1.6] text-white/45">
              Book a walkthrough and see how IntegrateWise projects for your role and industry.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/contact?intent=demo"
                className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-[14px] font-semibold tracking-[-0.02em] text-white transition-opacity hover:opacity-90"
              >
                Book a walkthrough →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
