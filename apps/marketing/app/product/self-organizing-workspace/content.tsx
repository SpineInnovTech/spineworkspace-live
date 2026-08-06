"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  Database,
  LayoutTemplate,
  FileText,
  Brain,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Users,
  Eye,
  GitBranch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpineThread } from "./spine-thread";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

const records = [
  "Accounts",
  "Contacts",
  "Tasks",
  "Initiatives",
  "Signals",
  "Objectives",
  "Decisions",
  "Risks",
];

const tableRows = [
  { account: "Acme Corp", health: "Strong", mrr: "$14,200", owner: "Jamie" },
  { account: "Globex", health: "At risk", mrr: "$8,900", owner: "Alex" },
  { account: "Soylent", health: "Stable", mrr: "$22,400", owner: "Sam" },
  { account: "Initech", health: "Watch", mrr: "$5,300", owner: "Taylor" },
];

const roles = [
  {
    key: "csm",
    label: "Customer Success",
    icon: Users,
    headline: "Account health and next actions",
    fields: ["Health", "Renewal", "Open tasks", "Risks"],
    rows: [
      { a: "Acme Corp", b: "Strong", c: "120 days", d: "2", e: "None" },
      { a: "Globex", b: "At risk", c: "45 days", d: "5", e: "1 open" },
      { a: "Soylent", b: "Stable", c: "210 days", d: "1", e: "None" },
    ],
  },
  {
    key: "ae",
    label: "Account Executive",
    icon: Eye,
    headline: "Opportunities, stakeholders, movement",
    fields: ["Stage", "Close date", "Champion", "Next step"],
    rows: [
      { a: "Acme Corp", b: "Negotiation", c: "Aug 15", d: "CEO", e: "Proposal" },
      { a: "Globex", b: "Demo", c: "Aug 22", d: "VP Sales", e: "Pricing" },
      { a: "Soylent", b: "Qualified", c: "Sep 1", d: "CTO", e: "Discovery" },
    ],
  },
  {
    key: "architect",
    label: "Solutions Architect",
    icon: GitBranch,
    headline: "Dependencies, blockers, implementation",
    fields: ["Status", "Blocker", "Owner", "ETA"],
    rows: [
      { a: "Acme Corp", b: "Deploy", c: "API scope", d: "Jamie", e: "2 days" },
      { a: "Globex", b: "Config", c: "SSO", d: "Alex", e: "1 week" },
      { a: "Soylent", b: "Live", c: "—", d: "Sam", e: "Done" },
    ],
  },
  {
    key: "exec",
    label: "Executive",
    icon: ShieldCheck,
    headline: "Portfolio priorities and exposure",
    fields: ["Quarter", "ARR at risk", "Decision log", "Board note"],
    rows: [
      { a: "Acme Corp", b: "Expansion", c: "$0", d: "Renewed", e: "Reference" },
      { a: "Globex", b: "Retain", c: "$89k", d: "Pending", e: "Mitigation" },
      { a: "Soylent", b: "Grow", c: "$0", d: "Approved", e: "Case study" },
    ],
  },
];

const organizeSteps = [
  {
    title: "Connect new information",
    description: "Incoming records are linked to the right people, accounts, and objectives.",
  },
  {
    title: "Update the relevant views",
    description: "Every role-specific lens reflects the change without manual refresh.",
  },
  {
    title: "Surface it to owners",
    description: "The right user sees what changed and why it matters to them.",
  },
  {
    title: "Find related work",
    description: "Downstream tasks, documents, and decisions are traced automatically.",
  },
  {
    title: "Prepare a response",
    description: "The Twin assembles context, options, and a recommended next step.",
  },
  {
    title: "Request approval",
    description: "Consequential actions are proposed; nothing executes without consent.",
  },
];

const promises = [
  {
    title: "Nothing is forgotten",
    description: "Decisions, signals, and conversations become part of the Spine, not lost threads.",
  },
  {
    title: "Context follows the work",
    description: "Open any record and the surrounding narrative, people, and history are already there.",
  },
  {
    title: "The workspace organizes itself",
    description: "Relationships are maintained as you work, so the system gets sharper with use.",
  },
  {
    title: "You remain in control",
    description: "The Twin proposes and explains. You review, adjust, and approve every action.",
  },
];

export function TheSelfOrganizingWorkspaceContent() {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative" ref={contentRef}>
      <SpineThread containerRef={contentRef} />

      <div className="relative z-10">
        <Hero />
        <TablesSection />
        <ViewsSection />
        <DocsSection />
        <TwinSection />
        <HowItOrganizesSection />
        <PromiseSection />
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-[90vh] flex-col justify-center px-6 pt-[120px] pb-20 md:px-10">
      <div className="relative z-10 mx-auto w-full max-w-[1100px]">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="flex flex-col items-start"
        >
          <motion.p
            variants={fadeUp}
            className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400"
          >
            IntegrateWise Workbench
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="mt-6 max-w-[920px] text-[clamp(42px,6.5vw,84px)] font-semibold leading-[1.02] tracking-[-0.04em] text-white"
          >
            The Self&#8209;Organizing Workspace
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-8 max-w-[640px] text-xl leading-relaxed text-white/70 md:text-2xl"
          >
            Tables, views, and docs—unified by your Twin. Structured truth, operational lenses, and
            narrative context stay connected so the workspace helps move work forward.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Button
              asChild
              size="lg"
              className="h-[44px] rounded-xl px-6 text-[15px] font-semibold tracking-[-0.02em] text-white"
              style={{
                background: "var(--gradient-primary)",
                border: "1px solid rgba(52,211,153,0.25)",
                boxShadow: "var(--shadow-button)",
              }}
            >
              <Link href="https://app.integratewise.ai/app?signup=1">Activate IntegrateWise</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-[44px] rounded-xl border-white/10 bg-white/[0.03] px-6 text-[15px] font-semibold text-white/80 backdrop-blur-sm hover:bg-white/[0.06] hover:text-white"
            >
              <Link href="#how-it-organizes">
                See how it organizes
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>

        <HeroSpine />
      </div>
    </section>
  );
}

function HeroSpine() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.6, duration: 0.8 }}
      className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 lg:block"
      aria-hidden="true"
    >
      <div className="relative h-[420px] w-[360px]">
        <svg
          viewBox="0 0 360 420"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <motion.path
            d="M 80 80 C 150 80, 220 140, 220 210 S 140 340, 280 360"
            stroke="url(#hero-spine-gradient)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />
          <defs>
            <linearGradient id="hero-spine-gradient" x1="0" y1="0" x2="0" y2="420">
              <stop offset="0%" stopColor="#628BEA" stopOpacity="0" />
              <stop offset="30%" stopColor="#628BEA" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#3C68D9" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3C68D9" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <Node x={80} y={80} icon={Database} label="Tables" delay={0.3} />
        <Node x={220} y={210} icon={LayoutTemplate} label="Views" delay={0.7} />
        <Node x={280} y={360} icon={FileText} label="Docs" delay={1.1} />
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.4, type: "spring", stiffness: 200, damping: 18 }}
          className="absolute left-[158px] top-[188px] flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/40 bg-dark-section shadow-[0_0_40px_rgba(60,104,217,0.25)]"
        >
          <Brain className="h-5 w-5 text-emerald-300" />
        </motion.div>
      </div>
    </motion.div>
  );
}

function Node({
  x,
  y,
  icon: Icon,
  label,
  delay,
}: {
  x: number;
  y: number;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay, type: "spring", stiffness: 200, damping: 18 }}
      className="absolute flex flex-col items-center gap-2"
      style={{ left: x - 24, top: y - 24 }}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-dark-section shadow-lg">
        <Icon className="h-5 w-5 text-white/80" />
      </div>
      <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">{label}</span>
    </motion.div>
  );
}

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
      {children}
    </span>
  );
}

function TablesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <section className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2">
        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="order-2 lg:order-1"
        >
          <motion.div variants={fadeUp}>
            <SectionEyebrow>01 — Spine</SectionEyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-5 text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
          >
            Tables hold the truth
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 text-lg leading-[1.7] text-white/70">
            Tables form the underlying Spine of the workspace. They contain the operational records
            that keep the business running: accounts, contacts, tasks, signals, objectives, decisions,
            risks.
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 text-lg leading-[1.7] text-white/70">
            Users do not work with raw tables. Tables operate beneath the workspace as the governed
            source of truth from which every view, page, workflow, and Twin action is derived.
          </motion.p>
          <motion.ul
            variants={stagger}
            className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3"
          >
            {records.map((record) => (
              <motion.li
                key={record}
                variants={fadeUp}
                className="flex items-center gap-2.5 text-sm font-medium text-white/60"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {record}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="order-1 lg:order-2"
        >
          <div className="relative">
            <div className="absolute -inset-4 rounded-[32px] bg-emerald-500/[0.06] blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-dark-section shadow-2xl">
              <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-white/30">
                  accounts
                </span>
              </div>
              <div className="overflow-x-auto p-4">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40">
                        Account
                      </th>
                      <th className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40">
                        Health
                      </th>
                      <th className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40">
                        MRR
                      </th>
                      <th className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40">
                        Owner
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {tableRows.map((row) => (
                      <tr key={row.account}>
                        <td className="py-3 font-medium text-white/90">{row.account}</td>
                        <td className="py-3">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              row.health === "Strong"
                                ? "bg-emerald-500/15 text-emerald-300"
                                : row.health === "At risk"
                                  ? "bg-amber-500/15 text-amber-300"
                                  : row.health === "Watch"
                                    ? "bg-rose-500/15 text-rose-300"
                                    : "bg-white/10 text-white/60"
                            }`}
                          >
                            {row.health}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-white/70">{row.mrr}</td>
                        <td className="py-3 text-white/50">{row.owner}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ViewsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const [activeRole, setActiveRole] = useState(roles[0]);

  return (
    <section className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="order-1"
        >
          <div className="relative">
            <div className="absolute -inset-4 rounded-[32px] bg-emerald-500/[0.06] blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-dark-section shadow-2xl">
              <div className="border-b border-white/[0.06] px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    return (
                      <button
                        key={role.key}
                        type="button"
                        aria-pressed={activeRole.key === role.key}
                        onClick={() => setActiveRole(role)}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                          activeRole.key === role.key
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-white/80"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {role.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="p-4">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-white/30">
                  {activeRole.headline}
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        <th className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40">
                          Account
                        </th>
                        {activeRole.fields.map((field) => (
                          <th
                            key={field}
                            className="pb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-white/40"
                          >
                            {field}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {activeRole.rows.map((row, i) => (
                        <motion.tr
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.25, delay: i * 0.05 }}
                        >
                          <td className="py-2.5 font-medium text-white/90">{row.a}</td>
                          <td className="py-2.5 text-white/70">{row.b}</td>
                          <td className="py-2.5 text-white/70">{row.c}</td>
                          <td className="py-2.5 text-white/70">{row.d}</td>
                          <td className="py-2.5 text-white/70">{row.e}</td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="order-2"
        >
          <motion.div variants={fadeUp}>
            <SectionEyebrow>02 — Lenses</SectionEyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-5 text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
          >
            Views turn truth into work
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 text-lg leading-[1.7] text-white/70">
            Views are interactive lenses over the Spine. A task list, a renewal pipeline, an account
            health workspace, and an executive portfolio can all draw from the same underlying
            records.
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 text-lg leading-[1.7] text-white/70">
            Each role sees what matters to them. The same account appears as health data to a CSM,
            opportunity data to an AE, dependencies to a Solutions Architect, and portfolio exposure to
            an executive.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            {["Customer Success", "Sales", "Solutions", "Executives"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs font-semibold text-white/50"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function DocsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <section className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto grid max-w-[1200px] items-center gap-16 lg:grid-cols-2">
        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="order-2 lg:order-1"
        >
          <motion.div variants={fadeUp}>
            <SectionEyebrow>03 — Narrative</SectionEyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-5 text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
          >
            Docs carry narrative and context
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 text-lg leading-[1.7] text-white/70">
            Docs and pages provide the free-form working layer. They hold reasoning, discussion,
            research, and decisions that structured records alone cannot capture.
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 text-lg leading-[1.7] text-white/70">
            Every page can be connected to accounts, initiatives, objectives, contacts, tasks,
            risks, and other Spine entities. Pages can contain live views, so structured
            information stays current inside the narrative.
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 text-lg leading-[1.7] text-white/70">
            A decision written in a document can become a task. A concern can become a risk. A
            committed outcome can become an objective. The Twin proposes the change; you approve it.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 40 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="order-1 lg:order-2"
        >
          <div className="relative">
            <div className="absolute -inset-4 rounded-[32px] bg-emerald-500/[0.06] blur-3xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-dark-section shadow-2xl">
              <div className="border-b border-white/[0.06] px-4 py-3">
                <span className="font-mono text-[11px] uppercase tracking-widest text-white/30">
                  QBR brief — Acme Corp
                </span>
              </div>
              <div className="space-y-4 p-6">
                <div className="space-y-1.5">
                  <div className="h-2.5 w-3/4 rounded bg-white/[0.08]" />
                  <div className="h-2.5 w-1/2 rounded bg-white/[0.08]" />
                  <div className="h-2.5 w-5/6 rounded bg-white/[0.08]" />
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-400/80">
                    Live view · Accounts
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span>Health</span>
                      <span className="text-emerald-300">Strong</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span>MRR</span>
                      <span className="font-mono">$14,200</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span>Open tasks</span>
                      <span className="font-mono">2</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-200">Twin suggestion</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-emerald-200/70">
                      The renewal conversation surfaced budget pressure. Create a risk and link it to
                      the account?
                    </p>
                    <div className="mt-2 flex gap-2">
                      <span className="inline-flex items-center rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Review
                      </span>
                      <span className="inline-flex items-center rounded bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-white/40">
                        Dismiss
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TwinSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <section className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-16 lg:grid-cols-2">
          <motion.div
            initial="hidden"
            animate={inView ? "visible" : "hidden"}
            variants={stagger}
          >
            <motion.div variants={fadeUp}>
              <SectionEyebrow>04 — Twin</SectionEyebrow>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mt-5 text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
            >
              The Twin unifies the workspace
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-6 text-lg leading-[1.7] text-white/70">
              The Twin is not an idle chatbot waiting in a sidebar. It appears in the context of the
              work the user is already doing.
            </motion.p>
            <motion.p variants={fadeUp} className="mt-4 text-lg leading-[1.7] text-white/70">
              Select an account, task, signal, document, initiative, or decision, and the Twin
              assembles relevant context, connects related records, explains why something matters,
              surfaces missing information, and proposes actions with evidence.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 space-y-3">
              {[
                "Assemble context",
                "Connect related records",
                "Identify risks and dependencies",
                "Prepare summaries and documents",
                "Propose updates and actions",
                "Show evidence behind each proposal",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-white/70">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="text-base">{item}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            <div className="relative h-[360px] w-full max-w-[420px]">
              <svg
                viewBox="0 0 420 360"
                fill="none"
                className="absolute inset-0 h-full w-full"
              >
                <motion.path
                  d="M 210 180 L 210 80 M 210 180 L 80 280 M 210 180 L 340 280"
                  stroke="rgba(52,211,153,0.25)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                />
              </svg>

              <div className="absolute left-1/2 top-[52px] -translate-x-1/2">
                <PrimitiveNode icon={Database} label="Tables" />
              </div>
              <div className="absolute bottom-[52px] left-[36px]">
                <PrimitiveNode icon={LayoutTemplate} label="Views" />
              </div>
              <div className="absolute bottom-[52px] right-[36px]">
                <PrimitiveNode icon={FileText} label="Docs" />
              </div>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 18 }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/30 bg-dark-section shadow-[0_0_60px_rgba(60,104,217,0.3)]">
                    <Brain className="h-8 w-8 text-emerald-300" />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                    Twin
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function PrimitiveNode({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.12] bg-dark-section">
        <Icon className="h-5 w-5 text-white/80" />
      </div>
      <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">{label}</span>
    </div>
  );
}

function HowItOrganizesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <section id="how-it-organizes" className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto max-w-[1200px]">
        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="mb-16"
        >
          <motion.div variants={fadeUp}>
            <SectionEyebrow>05 — Sequence</SectionEyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-5 max-w-2xl text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
          >
            How the workspace organizes itself
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-5 max-w-2xl text-lg leading-[1.7] text-white/70">
            As work happens, IntegrateWise continuously maintains the relationships between
            structured records, operational views, documents, decisions, and actions.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {organizeSteps.map((step, index) => (
            <motion.div
              key={step.title}
              variants={fadeUp}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-dark-section p-6 transition-colors hover:border-emerald-500/30"
            >
              <span className="font-mono text-sm font-semibold text-emerald-400/80">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/50">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function PromiseSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });

  return (
    <section className="px-6 py-28 md:px-10 md:py-36" ref={ref}>
      <div className="mx-auto max-w-[1200px]">
        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="mb-16 text-center"
        >
          <motion.div variants={fadeUp}>
            <SectionEyebrow>06 — Promise</SectionEyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mx-auto mt-5 max-w-3xl text-[clamp(34px,4.5vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white"
          >
            Your workspace should understand how your work fits together
          </motion.h2>
          <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-2xl text-lg leading-[1.7] text-white/70">
            IntegrateWise keeps truth, context, decisions, and action connected—so people spend
            less time reconstructing what happened and more time moving work forward.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="grid gap-4 md:grid-cols-2"
        >
          {promises.map((item) => (
            <motion.div
              key={item.title}
              variants={fadeUp}
              className="rounded-2xl border border-white/[0.08] bg-dark-section p-8"
            >
              <h3 className="text-xl font-semibold tracking-[-0.02em] text-white">{item.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-white/60">{item.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
