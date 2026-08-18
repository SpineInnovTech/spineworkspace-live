"use client";

import { KeyRound, Wrench, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { DashboardMockup } from "@/components/dashboard-mockup";

const pillars = [
  {
    num: "01",
    icon: KeyRound,
    title: "OneAuth Connectivity",
    description:
      "One connection per host. Entire ecosystem discovers tools and projections without N×M re-connections.",
  },
  {
    num: "02",
    icon: Wrench,
    title: "Capability Fabric",
    description:
      "MCP-connected capabilities bring approved tools into governed workflows while people retain authority over actions.",
  },
  {
    num: "03",
    icon: RefreshCw,
    title: "Continuity via Loop",
    description:
      "Continuous OODA cycle (Observe, Orient, Decide, Act) retaining durable truth, memory, and human approval.",
  },
];

export function SolutionSection() {
  return (
    <section className="arvio-section bg-muted">
      <div className="mx-auto max-w-[1100px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="section-heading">
            The Self-Organizing Workspace{" "}
            <span className="text-primary">over the Adaptive Spine.</span>
          </h2>
          <p className="mt-6 text-[17px] font-medium leading-[1.5] tracking-[-0.02em] text-muted-foreground">
            Manage work, track context, delegate intent. The Twin reasons through the Continuity
            Loop while humans authorize every action.
          </p>
        </motion.div>

        {/* Workbench mockup — one surface, with Twin surfacing contextually */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{
            type: "spring",
            bounce: 0.2,
            duration: 0.8,
            delay: 0.15,
          }}
          className="mx-auto mt-12 max-w-[900px]"
        >
          <DashboardMockup />
        </motion.div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-3">
          {pillars.map(({ num, icon: Icon, title, description }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{
                type: "spring",
                bounce: 0.2,
                duration: 0.6,
                delay: i * 0.1,
              }}
              className="arvio-card flex flex-col items-start p-8"
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ background: "var(--gradient-primary-icon)" }}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <span className="text-[12px] font-bold uppercase tracking-[0.15em] text-primary">
                  {num}
                </span>
              </div>
              <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.03em] leading-[1.3]">
                {title}
              </h3>
              <p className="mt-3 text-[15px] font-medium leading-[1.5] tracking-[-0.02em] text-muted-foreground">
                {description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Equation */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            type: "spring",
            bounce: 0.2,
            duration: 0.6,
            delay: 0.3,
          }}
          className="mx-auto mt-10 max-w-2xl text-center"
        >
          <p className="text-[15px] font-semibold tracking-[-0.02em] text-foreground">
            One nervous system.{" "}
            <span className="text-primary">Every tool connected. Every action approved.</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
