/**
 * Trust Section — Human-in-the-Loop & Governance
 * Emphasizes the approval-controlled nature of the platform
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, CheckCircle, XCircle, Eye, Lock, UserCheck, AlertTriangle } from "lucide-react";

const trustPrinciples = [
  {
    icon: Eye,
    title: "Full Context Visibility",
    description: "AI recommendations include evidence and reasoning from connected data sources.",
  },
  {
    icon: UserCheck,
    title: "Explicit Approvals",
    description: "No action executes without human review. Every automation waits for your go-ahead.",
  },
  {
    icon: Lock,
    title: "Truth Before Intelligence",
    description: "Structured data, unstructured context, and AI content follow separate trust paths.",
  },
  {
    icon: Shield,
    title: "Governance Built-In",
    description: "Policy checks run before any action proposal reaches your approval queue.",
  },
];

export function TrustSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32"
      style={{ background: "#FFFFFF" }}
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="max-w-3xl mb-16">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="inline-block px-4 py-2 rounded-full text-sm font-medium mb-4"
              style={{
                background: "rgba(235, 67, 121, 0.1)",
                color: "#EB4379",
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              Trust & Governance
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
              style={{ color: "#1B2544" }}
            >
              AI Proposes.
              <br />
              <span style={{ color: "#EB4379" }}>Humans Approve.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg"
              style={{ color: "#5F6E93" }}
            >
              Every action flows through Think → Govern → HITL → Act. 
              You stay in control while AI handles the context and reasoning.
            </motion.p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Approval UI Mock */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="relative"
            >
              <div
                className="p-6 rounded-3xl"
                style={{
                  background: "#F7F9FC",
                  border: "1px solid #E8ECF2",
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "rgba(235, 67, 121, 0.1)" }}
                    >
                      <AlertTriangle className="w-4 h-4" style={{ color: "#EB4379" }} />
                    </div>
                    <span className="font-semibold" style={{ color: "#1B2544" }}>
                      Action Proposed
                    </span>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">
                    Pending
                  </span>
                </div>

                {/* Content */}
                <div
                  className="p-4 rounded-xl mb-6"
                  style={{ background: "#FFFFFF", border: "1px solid #E8ECF2" }}
                >
                  <p className="text-sm mb-4" style={{ color: "#475578" }}>
                    <strong style={{ color: "#1B2544" }}>High churn risk detected</strong> for 
                    Acme Corp ($250K ARR). AI recommends scheduling an executive business review 
                    and assigning a dedicated CSM.
                  </p>
                  
                  {/* Evidence */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs" style={{ color: "#5F6E93" }}>
                      <CheckCircle className="w-3 h-3" style={{ color: "#10B981" }} />
                      <span>Support tickets increased 3x in last 30 days</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: "#5F6E93" }}>
                      <CheckCircle className="w-3 h-3" style={{ color: "#10B981" }} />
                      <span>Product usage down 40% from baseline</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: "#5F6E93" }}>
                      <CheckCircle className="w-3 h-3" style={{ color: "#10B981" }} />
                      <span>Champion left; no new stakeholder identified</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all hover:shadow-md"
                    style={{
                      background: "#4154A3",
                      color: "#FFFFFF",
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Approve Action
                    </div>
                  </button>
                  <button
                    className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all hover:shadow-md"
                    style={{
                      background: "#FFFFFF",
                      color: "#475578",
                      border: "1px solid #D5DAE5",
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Dismiss
                    </div>
                  </button>
                </div>

                {/* Confidence Score */}
                <div className="mt-4 pt-4 border-t" style={{ borderColor: "#E8ECF2" }}>
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: "#7B8AAD" }}>AI Confidence</span>
                    <span className="font-semibold" style={{ color: "#4154A3" }}>94%</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full"
                      style={{ width: "94%", background: "#4154A3" }}
                    />
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div
                className="absolute -top-4 -right-4 w-24 h-24 rounded-full blur-2xl"
                style={{ background: "rgba(235, 67, 121, 0.1)" }}
              />
              <div
                className="absolute -bottom-4 -left-4 w-32 h-32 rounded-full blur-2xl"
                style={{ background: "rgba(65, 84, 163, 0.1)" }}
              />
            </motion.div>

            {/* Trust Principles */}
            <div className="space-y-6">
              {trustPrinciples.map((principle, i) => (
                <motion.div
                  key={principle.title}
                  initial={{ opacity: 0, x: 30 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                  className="flex gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: "rgba(65, 84, 163, 0.1)" }}
                  >
                    <principle.icon className="w-6 h-6" style={{ color: "#4154A3" }} />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1" style={{ color: "#1B2544" }}>
                      {principle.title}
                    </h3>
                    <p className="text-sm" style={{ color: "#5F6E93" }}>
                      {principle.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
