import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { LayoutDashboard, Brain, Users, TrendingUp, Command, Package, Sparkles, CheckCircle, MessageSquare, FileText } from "lucide-react";

const departments = [
  { name: "Customer Success", icon: Users, color: "var(--iw-domain-cs)", views: ["Accounts", "Risks", "Expansion", "Analytics"] },
  { name: "Sales", icon: TrendingUp, color: "var(--iw-domain-sales)", views: ["Pipeline", "Deals", "Forecast", "Activities"] },
  { name: "RevOps", icon: Command, color: "var(--iw-domain-revops)", views: ["Command", "Data Quality", "Routing", "Attribution"] },
  { name: "Product", icon: Package, color: "var(--iw-domain-product)", views: ["Roadmap", "Features", "Bugs", "Feedback"] },
];

const l2Features = [
  { icon: Sparkles, name: "Think Engine", desc: "AI reasoning" },
  { icon: CheckCircle, name: "Governance", desc: "Policy checks" },
  { icon: MessageSquare, name: "HITL", desc: "Human approval" },
  { icon: FileText, name: "Knowledge", desc: "Evidence search" },
];

export function Architecture() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  return (
    <section ref={ref} className="py-32 bg-muted/50 relative">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20 mb-6"
          >
            Two-Layer Architecture
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground"
          >
            Workspace + Intelligence
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground"
          >
            L1 is your daily workplace. L2 is the brain that thinks, proposes, 
            and learns — contextualized to your work.
          </motion.p>
        </div>

        {/* Architecture Diagram */}
        <div className="max-w-5xl mx-auto">
          {/* L1 Layer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <div className="p-6 lg:p-8 rounded-3xl bg-background border-2 border-primary/20 shadow-lg">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">L1: Workspace Layer</h3>
                  <p className="text-sm text-muted-foreground">Department-specific daily work</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {departments.map((dept, i) => (
                  <motion.div
                    key={dept.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="p-4 rounded-xl bg-muted border border-border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <dept.icon className="w-4 h-4" style={{ color: dept.color }} />
                      <span className="font-semibold text-sm text-foreground">{dept.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {dept.views.map((view) => (
                        <span key={view} className="text-xs px-2 py-1 rounded bg-background text-muted-foreground">
                          {view}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Connection */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
            className="flex justify-center mb-6"
          >
            <div className="w-px h-8 bg-gradient-to-b from-primary to-chart-4" />
          </motion.div>

          {/* L2 Layer */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.5 }}
            className="mb-8"
          >
            <div className="p-6 lg:p-8 rounded-3xl bg-foreground text-background shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-chart-4/20 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-chart-4" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">L2: Cognitive Layer</h3>
                  <p className="text-sm text-muted-foreground">Universal AI brain</p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {l2Features.map((feature) => (
                  <div key={feature.name} className="p-4 rounded-xl bg-background/10 border border-background/20">
                    <feature.icon className="w-5 h-5 mb-2 text-chart-4" />
                    <div className="text-sm font-semibold text-background">{feature.name}</div>
                    <div className="text-xs text-muted-foreground">{feature.desc}</div>
                  </div>
                ))}
              </div>

              {/* Cognitive Loop */}
              <div className="mt-6 pt-6 border-t border-background/10">
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                  {["Signal", "Think", "Govern", "HITL", "Act", "Adjust", "Loop"].map((step, i) => (
                    <span key={step} className="flex items-center">
                      <span className={`px-3 py-1 rounded-full font-medium ${
                        step === "HITL" ? "bg-chart-4/30 text-chart-4" : "bg-primary/20 text-primary"
                      }`}>
                        {step}
                      </span>
                      {i < 6 && <span className="mx-2 text-muted-foreground">→</span>}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Shortcut Hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.7 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
              <kbd className="px-2 py-0.5 rounded bg-background border border-border font-mono text-xs">⌘J</kbd>
              <span>Opens L2 from anywhere</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
