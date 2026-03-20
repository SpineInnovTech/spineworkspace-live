/**
 * The Spine Section — Explains the core concept
 * The Spine is the unified intelligence layer and single source of truth
 */

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Database, Link2, Brain, Shield, Layers, GitBranch } from "lucide-react";

const spineFeatures = [
  {
    icon: Database,
    title: "Single Source of Truth",
    description: "One adaptive data layer that unifies CRM, support, docs, conversations, and operations.",
  },
  {
    icon: Link2,
    title: "Identity Layer",
    description: "Connects entities across all systems — accounts, contacts, deals, tickets, and workflows.",
  },
  {
    icon: Brain,
    title: "Unified Intelligence",
    description: "The context model that powers AI reasoning across your entire operational stack.",
  },
  {
    icon: Layers,
    title: "Memory Layer",
    description: "Preserves history, relationships, and decisions across time for true institutional knowledge.",
  },
  {
    icon: Shield,
    title: "Governance Layer",
    description: "Built-in approval checkpoints ensure AI actions are reviewed before execution.",
  },
  {
    icon: GitBranch,
    title: "Adaptive Schema",
    description: "Grows with your business — reshapes by industry, department, and connected tools.",
  },
];

export function SpineSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });

  return (
    <section
      ref={ref}
      id="spine"
      className="py-20 lg:py-32"
      style={{ background: "#FFFFFF" }}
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
              background: "rgba(235, 67, 121, 0.1)",
              color: "#EB4379",
              fontFamily: "JetBrains Mono, monospace",
            }}
          >
            The Foundation
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
            style={{ color: "#1B2544" }}
          >
            Meet the{" "}
            <span style={{ color: "#4154A3" }}>Spine</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg lg:text-xl"
            style={{ color: "#5F6E93" }}
          >
            The Spine is not just a database. It is the unified intelligence layer that connects
            fragmented systems into one adaptive operational memory.
          </motion.p>
        </div>

        {/* Spine Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="relative max-w-4xl mx-auto mb-20 p-8 lg:p-12 rounded-3xl"
          style={{
            background: "linear-gradient(135deg, #F7F9FC 0%, #EDF0F5 100%)",
            border: "1px solid #D5DAE5",
          }}
        >
          {/* Center Spine */}
          <div className="relative flex flex-col items-center">
            <div
              className="w-48 h-48 rounded-2xl flex items-center justify-center mb-8 shadow-xl"
              style={{
                background: "linear-gradient(135deg, #4154A3 0%, #364789 100%)",
              }}
            >
              <div className="text-center text-white">
                <Database className="w-12 h-12 mx-auto mb-3" />
                <div className="text-lg font-bold">The Spine</div>
                <div className="text-sm opacity-80">SSOT + Context</div>
              </div>
            </div>

            {/* Connected Systems */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              {[
                { name: "CRM", color: "#10B981" },
                { name: "Support", color: "#3B82F6" },
                { name: "Finance", color: "#8B5CF6" },
                { name: "Product", color: "#F59E0B" },
              ].map((system, i) => (
                <motion.div
                  key={system.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                  className="p-4 rounded-xl text-center"
                  style={{
                    background: "#FFFFFF",
                    border: `2px solid ${system.color}20`,
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full mx-auto mb-2"
                    style={{ background: system.color }}
                  />
                  <span className="text-sm font-medium" style={{ color: "#475578" }}>
                    {system.name}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Connection Lines SVG */}
            <svg
              className="absolute top-48 left-1/2 -translate-x-1/2 w-full h-20 pointer-events-none opacity-30"
              viewBox="0 0 400 80"
              fill="none"
            >
              <line x1="80" y1="0" x2="50" y2="80" stroke="#4154A3" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="160" y1="0" x2="150" y2="80" stroke="#4154A3" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="240" y1="0" x2="250" y2="80" stroke="#4154A3" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="320" y1="0" x2="350" y2="80" stroke="#4154A3" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spineFeatures.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
              className="p-6 rounded-2xl transition-all duration-300 hover:shadow-lg group"
              style={{
                background: "#FFFFFF",
                border: "1px solid #E8ECF2",
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors group-hover:scale-110"
                style={{ background: "rgba(65, 84, 163, 0.1)" }}
              >
                <feature.icon className="w-6 h-6" style={{ color: "#4154A3" }} />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "#1B2544" }}>
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "#5F6E93" }}>
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
