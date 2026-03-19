/**
 * Hero Section — New Landing Page v2
 * Based on updated architecture and Framer theme system
 * 
 * Brand Colors:
 * - Primary: #4154A3
 * - Accent: #EB4379
 * - Background: #EDF0F5
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles, Shield, Brain } from "lucide-react";
import { Link } from "react-router";

export function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      className="relative min-h-[90vh] pt-20 pb-16 lg:pt-28 lg:pb-24 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #F7F9FC 0%, #EDF0F5 100%)",
      }}
    >
      {/* Background Pattern - Spine Node Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg
          className="absolute top-20 right-0 w-[800px] h-[800px] opacity-[0.03]"
          viewBox="0 0 800 800"
          fill="none"
        >
          <circle cx="400" cy="400" r="300" stroke="#4154A3" strokeWidth="1" />
          <circle cx="400" cy="400" r="200" stroke="#4154A3" strokeWidth="1" />
          <circle cx="400" cy="400" r="100" stroke="#4154A3" strokeWidth="1" />
          <line x1="400" y1="100" x2="400" y2="700" stroke="#4154A3" strokeWidth="1" />
          <line x1="100" y1="400" x2="700" y2="400" stroke="#4154A3" strokeWidth="1" />
        </svg>
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
          style={{ background: "rgba(65, 84, 163, 0.08)" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl"
          style={{ background: "rgba(235, 67, 121, 0.06)" }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6"
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
              style={{
                background: "rgba(65, 84, 163, 0.1)",
                color: "#4154A3",
                fontFamily: "JetBrains Mono, monospace",
              }}
            >
              <Sparkles className="w-4 h-4" />
              The Knowledge Workspace empowered by AI and the Spine
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight mb-6 leading-[1.1]"
            style={{ color: "#1B2544", fontFamily: "Plus Jakarta Sans, system-ui, sans-serif" }}
          >
            AI Thinks in Context
            <br />
            <span style={{ color: "#4154A3" }}>— and Waits for </span>
            <span
              className="relative"
              style={{ color: "#EB4379" }}
            >
              Approval
              <svg
                className="absolute -bottom-2 left-0 w-full"
                height="8"
                viewBox="0 0 200 8"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 4C50 0 150 8 200 4"
                  stroke="#EB4379"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.4"
                />
              </svg>
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg sm:text-xl lg:text-2xl mb-8 max-w-3xl leading-relaxed"
            style={{ color: "#5F6E93" }}
          >
            A universal workspace that adapts to every team, powered by the{" "}
            <span className="font-semibold" style={{ color: "#4154A3" }}>
              Spine
            </span>{" "}
            as the unified intelligence layer for tools, context, and decisions.
          </motion.p>

          {/* Value Props Row */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap gap-4 mb-10"
          >
            {[
              { icon: Brain, text: "Context-Aware AI" },
              { icon: Shield, text: "Human-Governed Actions" },
              { icon: Sparkles, text: "Adaptive Spine (SSOT)" },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-4 py-2 rounded-full"
                style={{ background: "rgba(255, 255, 255, 0.8)", border: "1px solid #D5DAE5" }}
              >
                <item.icon className="w-4 h-4" style={{ color: "#4154A3" }} />
                <span className="text-sm font-medium" style={{ color: "#475578" }}>
                  {item.text}
                </span>
              </div>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
              style={{
                background: "#4154A3",
                color: "#FFFFFF",
              }}
            >
              Start Free Workspace
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/platform"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
              style={{
                background: "#FFFFFF",
                color: "#475578",
                border: "1px solid #D5DAE5",
              }}
            >
              See How It Works
            </Link>
          </motion.div>

          {/* Trust Badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 pt-8 border-t"
            style={{ borderColor: "#D5DAE5" }}
          >
            <p className="text-sm mb-4" style={{ color: "#7B8AAD" }}>
              Trusted by account-centric teams at B2B SaaS companies
            </p>
            <div className="flex flex-wrap items-center gap-8 opacity-50">
              {/* Placeholder logos - would be replaced with actual customer logos */}
              {["Salesforce", "HubSpot", "Zendesk", "Stripe"].map((name) => (
                <span
                  key={name}
                  className="text-lg font-semibold"
                  style={{ color: "#7B8AAD", fontFamily: "Plus Jakarta Sans, sans-serif" }}
                >
                  {name}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
