"use client";

import { AlertTriangle, Eye, GitBranch, ShieldOff } from "lucide-react";
import { motion } from "framer-motion";

const problems = [
  {
    icon: GitBranch,
    text: "Context fragmentation. The CRM had the deal note, Jira had the bug, Stripe had the invoice. Context died at every tool boundary.",
  },
  {
    icon: Eye,
    text: "Ungoverned AI risk. Disconnected AI agents draft messages and take actions without verified policy, permissions, or evidence.",
  },
  {
    icon: ShieldOff,
    text: "Lost institutional memory. When tools or team members change, operational continuity resets. Nobody remembers what was decided or why.",
  },
  {
    icon: AlertTriangle,
    text: "Integration exhaustion. N×M fragile syncs and credential sprawl break continuously, leaving humans as manual data bridges.",
  },
];

export function ProblemSection() {
  return (
    <section className="arvio-section">
      <div className="mx-auto max-w-[1100px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="section-heading text-[rgba(246,239,239,1)]">The Operational Breakdown</h2>
          <p className="mt-6 text-[17px] font-medium leading-[1.5] tracking-[-0.02em] text-muted-foreground">
            Modern teams do not suffer from a lack of software—they suffer from operational
            fragmentation.
          </p>
        </motion.div>

        <div className="mx-auto mt-16 grid max-w-3xl gap-4 sm:grid-cols-2">
          {problems.map(({ icon: Icon, text }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6, delay: i * 0.1 }}
              className="arvio-card flex items-start gap-4 p-6"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{
                  background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.05))",
                }}
              >
                <Icon className="h-5 w-5 text-destructive" />
              </div>
              <p className="text-[15px] font-medium leading-[1.5] tracking-[-0.02em] text-foreground">
                {text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
