import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, CheckCircle, XCircle, Eye, Lock, UserCheck, AlertTriangle } from "lucide-react";

const principles = [
  { icon: Eye, title: "Full Context Visibility", description: "AI recommendations include evidence from connected sources." },
  { icon: UserCheck, title: "Explicit Approvals", description: "No action executes without human review and approval." },
  { icon: Lock, title: "Truth Before Intelligence", description: "Structured and unstructured data follow separate trust paths." },
  { icon: Shield, title: "Governance Built-In", description: "Policy checks run before any action proposal." },
];

export function Trust() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="py-32 bg-background relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-0 w-[500px] h-[500px] -translate-y-1/2 bg-chart-4/5 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="max-w-3xl mb-16">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-chart-4/10 text-chart-4 border border-chart-4/20 mb-6"
            >
              Trust & Governance
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground"
            >
              AI Proposes.
              <br />
              <span className="text-chart-4">Humans Approve.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
              className="text-xl text-muted-foreground"
            >
              Every action flows through Think → Govern → HITL → Act. 
              You stay in control while AI handles context and reasoning.
            </motion.p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Approval UI Mock */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.3 }}
              className="relative"
            >
              <div className="p-6 rounded-3xl bg-card border border-border shadow-xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-chart-4/10 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-chart-4" />
                    </div>
                    <span className="font-semibold text-foreground">Action Proposed</span>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-700">Pending</span>
                </div>

                {/* Content */}
                <div className="p-4 rounded-xl bg-muted border border-border mb-6">
                  <p className="text-sm text-foreground mb-4">
                    <strong>High churn risk detected</strong> for Acme Corp ($250K ARR). 
                    AI recommends scheduling an executive business review.
                  </p>
                  <div className="space-y-2">
                    {["Support tickets up 3x", "Product usage down 40%", "Champion left"].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CheckCircle className="w-3 h-3 text-primary" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Approve
                    </div>
                  </button>
                  <button className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border border-border">
                    <div className="flex items-center justify-center gap-2">
                      <XCircle className="w-4 h-4" />
                      Dismiss
                    </div>
                  </button>
                </div>

                {/* Confidence */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-muted-foreground">AI Confidence</span>
                    <span className="font-semibold text-primary">94%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted">
                    <div className="h-full w-[94%] rounded-full bg-primary" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Principles */}
            <div className="space-y-6">
              {principles.map((principle, i) => (
                <motion.div
                  key={principle.title}
                  initial={{ opacity: 0, x: 30 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <principle.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1 text-foreground">{principle.title}</h3>
                    <p className="text-sm text-muted-foreground">{principle.description}</p>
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
