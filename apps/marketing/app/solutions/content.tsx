"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Briefcase,
  Server,
  Workflow,
  DollarSign,
  TrendingUp,
  Megaphone,
  FileText,
  Headphones,
  Code,
  User,
  Users,
  ShieldCheck,
  LifeBuoy,
  Cpu,
  Palette,
  BookOpen,
  ArrowRight,
} from "lucide-react";

const solutions = [
  {
    icon: Briefcase,
    name: "Account Success",
    href: "/solutions/account-success",
    desc: "Detect churn signals across 4+ tools before it's too late. One customer. One record.",
  },
  {
    icon: Server,
    name: "Technical Account Success",
    href: "/solutions/technical-account-success",
    desc: "Monitor API quotas, webhook latency, and integration health across all tools.",
  },
  {
    icon: Workflow,
    name: "Business Operations",
    href: "/solutions/operations",
    desc: "Delivery, utilization, SLAs, and exceptions — operational clarity for business leaders.",
  },
  {
    icon: DollarSign,
    name: "Finance",
    href: "/solutions/finance",
    desc: "ARR waterfall, ASC 606 compliance, bank reconciliation — financial clarity.",
  },
  {
    icon: TrendingUp,
    name: "RevOps",
    href: "/solutions/revops",
    desc: "Pipeline, forecast accuracy, quota attainment, and sales-to-CS handoff.",
  },
  {
    icon: Megaphone,
    name: "Marketing",
    href: "/solutions/marketing",
    desc: "Multi-touch attribution, campaign spend optimization, and content performance.",
  },
  {
    icon: FileText,
    name: "Content",
    href: "/solutions/content",
    desc: "Content creation, publishing workflows, and performance analytics.",
  },
  {
    icon: Headphones,
    name: "Support",
    href: "/solutions/support",
    desc: "Ticket triage, SLA management, and customer satisfaction tracking.",
  },
  {
    icon: Code,
    name: "Product Engineering",
    href: "/solutions/productengineering",
    desc: "DORA metrics, roadmap, features, sprints, and deployment tracking.",
  },
  {
    icon: User,
    name: "Personal",
    href: "/solutions/personal",
    desc: "Tasks, notes, calendar, and personal productivity.",
  },
  {
    icon: Users,
    name: "Human Resources",
    href: "/solutions/humanresources",
    desc: "Employees, payroll, benefits, and recruiting management.",
  },
  {
    icon: ShieldCheck,
    name: "Legal & Compliance",
    href: "/solutions/legal",
    desc: "Contracts, compliance, and regulatory tracking.",
  },
  {
    icon: LifeBuoy,
    name: "Support Operations",
    href: "/solutions/support-ops",
    desc: "Ticket triage, SLA management, and customer satisfaction.",
  },
  {
    icon: Cpu,
    name: "Cloud Infrastructure Ops",
    href: "/solutions/ops",
    desc: "Compute ingestion, egress costs, and resource rightsizing.",
  },
  {
    icon: Palette,
    name: "BrandStore",
    href: "/solutions/brandstore",
    desc: "Brand asset compliance and design guidelines.",
  },
  {
    icon: BookOpen,
    name: "Org Memory",
    href: "/solutions/orgmemory",
    desc: "Continuity records and knowledge base.",
  },
];

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring", bounce: 0.2, duration: 0.6, delay },
});

export function SolutionsContent() {
  return (
    <>
      <section className="relative overflow-hidden bg-dark-section">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 75% 50%, rgba(60,104,217,0.06) 0%, transparent 100%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-6 pt-[160px] pb-[100px] md:px-16">
          <div className="text-center">
            <motion.h1
              {...fade(0.2)}
              className="text-[40px] font-semibold leading-[1.1em] tracking-[-0.05em] text-white sm:text-[52px] lg:text-[60px]"
            >
              Solutions for every <span className="text-primary">domain.</span>
            </motion.h1>
            <motion.p
              {...fade(0.4)}
              className="mx-auto mt-8 max-w-2xl text-[17px] font-medium leading-[1.5] tracking-[-0.02em] text-white/55"
            >
              One Spine. Dynamic Self-Organizing Workspaces for Human & AI collaborative work across
              every function, industry, and role.
            </motion.p>
          </div>
        </div>
      </section>

      <section className="arvio-section dark-section">
        <div className="mx-auto max-w-[1100px]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solutions.map(({ icon: Icon, name, href, desc }, i) => (
              <motion.div key={name} {...fade(i * 0.04)}>
                <Link
                  href={href}
                  className="group block rounded-xl border border-white/[0.06] bg-white/[0.02] p-6 transition-colors hover:border-primary/30 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: "var(--gradient-primary-icon)" }}
                    >
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[15px] font-semibold tracking-[-0.03em] text-white group-hover:text-primary transition-colors">
                        {name}
                      </h3>
                      <p className="mt-2 text-[13px] font-medium leading-[1.6] text-white/50">
                        {desc}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-white/20 group-hover:text-primary transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
