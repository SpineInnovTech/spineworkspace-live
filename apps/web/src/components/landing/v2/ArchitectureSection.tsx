/**
 * L1/L2 Architecture Section
 * Explains the two-layer architecture: Workspace (L1) + Cognitive (L2)
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  LayoutDashboard,
  Brain,
  Users,
  TrendingUp,
  HeadphonesIcon,
  Package,
  Command,
  MessageSquare,
  FileText,
  Calendar,
  CheckCircle,
  Sparkles,
} from "lucide-react";

const departments = [
  {
    name: "Customer Success",
    icon: Users,
    color: "#10B981",
    views: ["Home", "Accounts", "Contacts", "Risks", "Expansion", "Analytics"],
    description: "Unify account health, support signals, product usage, and renewals",
  },
  {
    name: "Sales",
    icon: TrendingUp,
    color: "#3B82F6",
    views: ["Pipeline", "Deals", "Contacts", "Forecast", "Activities"],
    description: "Connect deals, pipeline, activity, routing, and account history",
  },
  {
    name: "RevOps",
    icon: Command,
    color: "#8B5CF6",
    views: ["Command Center", "Data Quality", "Routing", "Attribution", "Territory"],
    description: "One model across pipeline, routing, forecasting, and attribution",
  },
  {
    name: "Product",
    icon: Package,
    color: "#F59E0B",
    views: ["Roadmap", "Features", "Bugs", "Sprints", "Releases", "Feedback"],
    description: "Link incidents, usage, feedback, and customer impact",
  },
];

const l2Features = [
  { icon: Sparkles, name: "Think Engine", desc: "AI reasoning and analysis" },
  { icon: CheckCircle, name: "Governance", desc: "Policy compliance check" },
  { icon: MessageSquare, name: "HITL", desc: "Human-in-the-loop approval" },
  { icon: FileText, name: "Knowledge", desc: "Context and evidence search" },
];

export function ArchitectureSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-32"
      style={{ background: "#F0F2F7" }}
    >
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-block px-4 py-2 rounded-full text-sm font-medium mb-4"
            style={{
              background: "rgba(65, 84, 163, 0.1)",
              color: "#4154A3",
              fontFamily: "JetBrains Mono, monospace",
            }}
          >
            Two-Layer Architecture
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
            style={{ color: "#1B2544" }}
          >
            Workspace + Intelligence
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg"
            style={{ color: "#5F6E93" }}
          >
            L1 is your daily workplace, shaped for your role. L2 is the brain that thinks,
            proposes, and learns — contextualized to whatever you're working on.
          </motion.p>
        </div>

        {/* Architecture Diagram */}
        <div className="max-w-5xl mx-auto">
          {/* L1 Layer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-6"
          >
            <div
              className="p-6 lg:p-8 rounded-3xl"
              style={{
                background: "#FFFFFF",
                border: "2px solid #4154A3",
                boxShadow: "0 10px 40px rgba(65, 84, 163, 0.1)",
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(65, 84, 163, 0.1)" }}
                >
                  <LayoutDashboard className="w-5 h-5" style={{ color: "#4154A3" }} />
                </div>
                <div>
                  <h3 className="text-xl font-bold" style={{ color: "#1B2544" }}>
                    L1: Workspace Layer
                  </h3>
                  <p className="text-sm" style={{ color: "#7B8AAD" }}>
                    Department-specific daily work
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {departments.map((dept, i) => (
                  <motion.div
                    key={dept.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ duration: 0.4, delay: 0.4 + i * 0.1 }}
                    className="p-4 rounded-xl transition-all hover:shadow-md"
                    style={{
                      background: "#F7F9FC",
                      border: `1px solid ${dept.color}20`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <dept.icon className="w-4 h-4" style={{ color: dept.color }} />
                      <span className="font-semibold text-sm" style={{ color: "#1B2544" }}>
                        {dept.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {dept.views.slice(0, 3).map((view) => (
                        <span
                          key={view}
                          className="text-xs px-2 py-1 rounded"
                          style={{ background: "#FFFFFF", color: "#5F6E93" }}
                        >
                          {view}
                        </span>
                      ))}
                      <span className="text-xs px-2 py-1" style={{ color: "#9BA8C2" }}>
                        +{dept.views.length - 3}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Connection Arrow */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.4, delay: 0.6 }}
            className="flex justify-center mb-6"
          >
            <div
              className="w-px h-8"
              style={{
                background: "linear-gradient(180deg, #4154A3 0%, #EB4379 100%)",
              }}
            />
          </motion.div>

          {/* L2 Layer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mb-8"
          >
            <div
              className="p-6 lg:p-8 rounded-3xl"
              style={{
                background: "linear-gradient(135deg, #1B2544 0%, #2F3D5E 100%)",
                boxShadow: "0 20px 60px rgba(27, 37, 68, 0.2)",
              }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "rgba(235, 67, 121, 0.2)" }}
                >
                  <Brain className="w-5 h-5" style={{ color: "#EB4379" }} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">L2: Cognitive Layer</h3>
                  <p className="text-sm" style={{ color: "#9BA8C2" }}>
                    Universal AI brain — context-aware across all departments
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {l2Features.map((feature, i) => (
                  <div
                    key={feature.name}
                    className="p-4 rounded-xl"
                    style={{ background: "rgba(255, 255, 255, 0.05)" }}
                  >
                    <feature.icon className="w-5 h-5 mb-2" style={{ color: "#EB4379" }} />
                    <div className="text-sm font-semibold text-white mb-1">
                      {feature.name}
                    </div>
                    <div className="text-xs" style={{ color: "#9BA8C2" }}>
                      {feature.desc}
                    </div>
                  </div>
                ))}
              </div>

              {/* Cognitive Loop */}
              <div className="mt-6 pt-6 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                  {["Signal", "Think", "Govern", "HITL", "Act", "Adjust", "Loop"].map(
                    (step, i) => (
                      <span key={step} className="flex items-center">
                        <span
                          className="px-3 py-1 rounded-full font-medium"
                          style={{
                            background:
                              step === "HITL"
                                ? "rgba(235, 67, 121, 0.3)"
                                : "rgba(65, 84, 163, 0.3)",
                            color: step === "HITL" ? "#F26694" : "#6B7DC4",
                          }}
                        >
                          {step}
                        </span>
                        {i < 6 && (
                          <span className="mx-2" style={{ color: "#5F6E93" }}>
                            →
                          </span>
                        )}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Universal Access Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="text-center"
          >
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
              style={{ background: "rgba(65, 84, 163, 0.1)", color: "#4154A3" }}
            >
              <span className="font-mono text-xs">⌘J</span>
              <span>Opens L2 from anywhere in the workspace</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
