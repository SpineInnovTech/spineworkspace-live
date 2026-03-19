import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Database, Link2, Brain, Shield, Layers, GitBranch } from "lucide-react";

const features = [
  {
    icon: Database,
    title: "Single Source of Truth",
    description: "One adaptive data layer unifying CRM, support, docs, and operations.",
  },
  {
    icon: Link2,
    title: "Identity Layer",
    description: "Connects entities across all systems — accounts, contacts, deals, tickets.",
  },
  {
    icon: Brain,
    title: "Unified Intelligence",
    description: "The context model powering AI reasoning across your operational stack.",
  },
  {
    icon: Layers,
    title: "Memory Layer",
    description: "Preserves history, relationships, and decisions for institutional knowledge.",
  },
  {
    icon: Shield,
    title: "Governance Layer",
    description: "Built-in approval checkpoints ensure AI actions are reviewed.",
  },
  {
    icon: GitBranch,
    title: "Adaptive Schema",
    description: "Grows with your business — reshapes by industry and department.",
  },
];

export function Spine() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="py-32 bg-card relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-chart-4/10 text-chart-4 border border-chart-4/20 mb-6"
          >
            The Foundation
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground"
          >
            Meet the <span className="text-primary">Spine</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground"
          >
            The Spine is not just a database. It is the unified intelligence layer 
            connecting fragmented systems into one adaptive operational memory.
          </motion.p>
        </div>

        {/* Spine Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="max-w-4xl mx-auto mb-20"
        >
          <div className="relative p-8 lg:p-12 rounded-3xl bg-background border border-border shadow-xl">
            {/* Center Hub */}
            <div className="flex flex-col items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-48 h-48 rounded-2xl flex flex-col items-center justify-center mb-8 shadow-2xl"
                style={{ 
                  background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary)) 100%)",
                }}
              >
                <Database className="w-12 h-12 text-primary-foreground mb-3" />
                <div className="text-lg font-bold text-primary-foreground">The Spine</div>
                <div className="text-sm text-primary-foreground/80">SSOT + Context</div>
              </motion.div>

              {/* Connected Systems */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                {[
                  { name: "CRM", color: "var(--iw-domain-cs)" },
                  { name: "Support", color: "var(--iw-domain-sales)" },
                  { name: "Finance", color: "var(--iw-domain-revops)" },
                  { name: "Product", color: "var(--iw-domain-product)" },
                ].map((system, i) => (
                  <motion.div
                    key={system.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="p-4 rounded-xl bg-muted border border-border text-center"
                  >
                    <div
                      className="w-3 h-3 rounded-full mx-auto mb-2"
                      style={{ background: system.color }}
                    />
                    <span className="text-sm font-medium text-foreground">{system.name}</span>
                  </motion.div>
                ))}
              </div>

              {/* Connection Lines SVG */}
              <svg className="absolute top-48 left-1/2 -translate-x-1/2 w-full h-20 pointer-events-none opacity-20" viewBox="0 0 400 80">
                <line x1="80" y1="0" x2="50" y2="80" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="160" y1="0" x2="150" y2="80" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="240" y1="0" x2="250" y2="80" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="320" y1="0" x2="350" y2="80" stroke="hsl(var(--primary))" strokeWidth="2" strokeDasharray="4 4" />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.4 + i * 0.1 }}
              whileHover={{ y: -4 }}
              className="p-6 rounded-2xl bg-background border border-border shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2 text-foreground">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
