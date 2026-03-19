import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Quote, TrendingUp, Shield, Zap, Users } from "lucide-react";

const stats = [
  { value: "$8M", label: "Account Risk Identified", icon: Shield },
  { value: "10x", label: "Faster Context Assembly", icon: Zap },
  { value: "360°", label: "Account Visibility", icon: Users },
  { value: "100%", label: "Approval Control", icon: TrendingUp },
];

export function Proof() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section ref={ref} className="py-32 bg-muted/50 relative">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            className="inline-block px-4 py-2 rounded-full text-sm font-medium bg-primary/10 text-primary border border-primary/20 mb-6"
          >
            Proven in Production
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-foreground"
          >
            Real Operations.
            <br />
            <span className="text-primary">Real Impact.</span>
          </motion.h2>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="p-6 rounded-2xl bg-background border border-border text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <stat.icon className="w-6 h-6 mx-auto mb-3 text-primary" />
              <div className="text-3xl lg:text-4xl font-bold mb-2 text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Case Study */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.4 }}
          className="max-w-4xl mx-auto"
        >
          <div className="p-8 lg:p-12 rounded-3xl bg-foreground text-background relative overflow-hidden">
            {/* Quote Icon */}
            <div className="absolute top-8 right-8 w-16 h-16 rounded-2xl bg-chart-4/20 flex items-center justify-center opacity-50">
              <Quote className="w-8 h-8 text-chart-4" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-chart-4/20 text-chart-4">Case Study</span>
                <span className="text-sm text-muted-foreground">Enterprise B2B SaaS</span>
              </div>

              <blockquote className="text-xl lg:text-2xl font-medium mb-6 leading-relaxed">
                "IntegrateWise surfaced signals from our CRM, support tickets, and product 
                usage that we had never connected before. We identified an 
                <span className="text-chart-4"> $8M account at risk </span>
                before it became a churn story."
              </blockquote>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-background/10 flex items-center justify-center text-lg font-bold">
                  VP
                </div>
                <div>
                  <div className="font-semibold">VP of Customer Success</div>
                  <div className="text-sm text-muted-foreground">Mid-Market SaaS Company</div>
                </div>
              </div>

              {/* Results */}
              <div className="mt-8 pt-8 border-t border-background/10">
                <div className="grid sm:grid-cols-3 gap-6">
                  <div>
                    <div className="text-2xl font-bold">$8M</div>
                    <div className="text-sm text-muted-foreground">Account saved</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">3 days</div>
                    <div className="text-sm text-muted-foreground">From signal to action</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">Renewed</div>
                    <div className="text-sm text-muted-foreground">With expansion</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Integrations */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ delay: 0.6 }}
          className="mt-20 text-center"
        >
          <p className="text-sm text-muted-foreground mb-6">Connects with your existing stack</p>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-12 opacity-40">
            {["Salesforce", "HubSpot", "Zendesk", "Stripe", "Slack", "Jira"].map((name) => (
              <span key={name} className="text-lg font-semibold text-foreground">{name}</span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
