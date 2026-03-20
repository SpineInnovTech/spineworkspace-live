/**
 * Proof Section — Real Results & Testimonials
 * The $8M account story and other proof points
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Quote, TrendingUp, Shield, Zap, Users } from "lucide-react";

const stats = [
  { value: "$8M", label: "Account Risk Identified", icon: Shield },
  { value: "10x", label: "Faster Context Assembly", icon: Zap },
  { value: "360°", label: "Account Visibility", icon: Users },
  { value: "100%", label: "Approval Control", icon: TrendingUp },
];

export function ProofSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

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
              background: "rgba(16, 185, 129, 0.1)",
              color: "#10B981",
              fontFamily: "JetBrains Mono, monospace",
            }}
          >
            Proven in Production
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
            style={{ color: "#1B2544" }}
          >
            Real Operations.
            <br />
            <span style={{ color: "#4154A3" }}>Real Impact.</span>
          </motion.h2>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}
              className="p-6 rounded-2xl text-center"
              style={{ background: "#FFFFFF", border: "1px solid #E8ECF2" }}
            >
              <stat.icon className="w-6 h-6 mx-auto mb-3" style={{ color: "#4154A3" }} />
              <div
                className="text-3xl lg:text-4xl font-bold mb-2"
                style={{ color: "#1B2544" }}
              >
                {stat.value}
              </div>
              <div className="text-sm" style={{ color: "#5F6E93" }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Case Study Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="max-w-4xl mx-auto"
        >
          <div
            className="p-8 lg:p-12 rounded-3xl relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #1B2544 0%, #2F3D5E 100%)",
            }}
          >
            {/* Quote Icon */}
            <div
              className="absolute top-8 right-8 w-16 h-16 rounded-2xl flex items-center justify-center opacity-20"
              style={{ background: "rgba(235, 67, 121, 0.3)" }}
            >
              <Quote className="w-8 h-8" style={{ color: "#EB4379" }} />
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                <div
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: "rgba(235, 67, 121, 0.2)", color: "#F26694" }}
                >
                  Case Study
                </div>
                <span className="text-sm" style={{ color: "#9BA8C2" }}>
                  Enterprise B2B SaaS
                </span>
              </div>

              <blockquote className="text-xl lg:text-2xl font-medium mb-6 text-white leading-relaxed">
                "IntegrateWise surfaced signals from our CRM, support tickets, and product 
                usage that we had never connected before. We identified an 
                <span style={{ color: "#F26694" }}> $8M account at risk </span>
                before it became a churn story."
              </blockquote>

              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                  style={{ background: "rgba(255, 255, 255, 0.1)", color: "#FFFFFF" }}
                >
                  VP
                </div>
                <div>
                  <div className="font-semibold text-white">VP of Customer Success</div>
                  <div className="text-sm" style={{ color: "#9BA8C2" }}>
                    Mid-Market SaaS Company
                  </div>
                </div>
              </div>

              {/* Key Results */}
              <div className="mt-8 pt-8 border-t border-white/10">
                <div className="grid sm:grid-cols-3 gap-6">
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">$8M</div>
                    <div className="text-sm" style={{ color: "#9BA8C2" }}>
                      Account at risk identified
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">3 days</div>
                    <div className="text-sm" style={{ color: "#9BA8C2" }}>
                      From signal to intervention
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white mb-1">Saved</div>
                    <div className="text-sm" style={{ color: "#9BA8C2" }}>
                      Account renewed with expansion
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trust Logos */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 text-center"
        >
          <p className="text-sm mb-6" style={{ color: "#7B8AAD" }}>
            Connects with your existing stack
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-12 opacity-40">
            {["Salesforce", "HubSpot", "Zendesk", "Stripe", "Slack", "Jira"].map(
              (name) => (
                <span
                  key={name}
                  className="text-lg font-semibold"
                  style={{ color: "#475578" }}
                >
                  {name}
                </span>
              )
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
