/**
<<<<<<< HEAD
 * IntegrateWise Landing Page
 *
 * 10-Section Scroll Journey
 * Positioning: From fragmented tool chaos → unified operational simplicity
 *
 * Structure:
 * 01. Hero: The Disconnected Reality
 * 02. The Pain: One Customer, Seven Systems
 * 03. The Bridge: Non-Invasive Connection
 * 04. The Showdown: Connected Ecosystem
 * 05. The Collapse: Instant Cognitive Relief
 * 06. AI as a Consequence: Ambient Twin
 * 07. Capability Execution: Unified Action
 * 08. Absolute Control: OODA Gateway
 * 09. The Compounding Cycle: Retained Continuity
 * 10. Role Specificity: Custom L1 Lenses
 */

import React, { useState, useEffect } from "react";
import { ChevronDown, ArrowRight, Play } from "lucide-react";

// ─── 01: Hero Section ─────────────────────────────────────────────
function HeroSection() {
  const toolLogos = [
    { name: "Salesforce", x: "10%", y: "15%", color: "rgba(0, 112, 243, 0.1)" },
    { name: "Zendesk", x: "25%", y: "35%", color: "rgba(3, 155, 229, 0.1)" },
    { name: "Linear", x: "50%", y: "10%", color: "rgba(129, 119, 255, 0.1)" },
    { name: "Slack", x: "70%", y: "40%", color: "rgba(229, 89, 114, 0.1)" },
    { name: "GitHub", x: "85%", y: "20%", color: "rgba(88, 87, 85, 0.1)" },
  ];

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-background via-background to-background overflow-hidden flex items-center justify-center">
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-grid-pattern" />
      </div>

      {/* Floating tool indicators */}
      <div className="absolute inset-0">
        {toolLogos.map((tool, i) => (
          <div
            key={i}
            className="absolute w-24 h-24 rounded-xl border border-accent/20 bg-accent/5 flex items-center justify-center text-xs font-mono text-accent/40 animate-float"
            style={{
              left: tool.x,
              top: tool.y,
              animationDelay: `${i * 0.2}s`,
              backgroundColor: tool.color,
            }}
          >
            {tool.name}
          </div>
        ))}
      </div>

      {/* Thread connecting endpoints */}
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
        <defs>
          <linearGradient id="threadGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4a7c59" stopOpacity="0" />
            <stop offset="50%" stopColor="#4a7c59" stopOpacity="1" />
            <stop offset="100%" stopColor="#4a7c59" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="10%" y1="15%" x2="50%" y2="50%" stroke="url(#threadGradient)" strokeWidth="2" />
        <line x1="50%" y1="50%" x2="85%" y2="20%" stroke="url(#threadGradient)" strokeWidth="2" />
      </svg>

      {/* Central content */}
      <div className="relative z-10 text-center max-w-3xl mx-auto px-6">
        <div className="inline-block mb-4 px-3 py-1 rounded-full bg-accent/10 border border-accent/30">
          <span className="text-sm font-mono text-accent">The Connected Operating System</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6">
          Keep your tools.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent/60">
            Connect the work.
          </span>
        </h1>

        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
          Your systems already hold the truth. IntegrateWise weaves them together—silently, safely,
          and completely under your control.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <button className="px-8 py-4 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-all flex items-center justify-center gap-2">
            Start Free <ArrowRight size={18} />
          </button>
          <button className="px-8 py-4 border border-accent/30 rounded-lg font-semibold text-accent hover:bg-accent/5 transition-all flex items-center justify-center gap-2">
            <Play size={18} /> See Demo
          </button>
        </div>

        <div className="text-sm text-muted-foreground">
          No credit card required • Self-hosted or cloud
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 animate-bounce">
        <ChevronDown className="text-muted-foreground" size={24} />
      </div>
    </section>
  );
}

// ─── 02: The Pain Section ─────────────────────────────────────────────
function PainSection() {
  const systems = [
    { name: "Salesforce", data: "Account Status" },
    { name: "Linear", data: "Recent Tasks" },
    { name: "Slack", data: "Notes" },
    { name: "Gmail", data: "Emails" },
    { name: "GitHub", data: "Commits" },
    { name: "Zendesk", data: "Support Tickets" },
    { name: "Analytics", data: "Metrics" },
  ];

  return (
    <section className="min-h-screen bg-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            One customer story, seven systems
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every system knows something. Your team carries the rest in their heads.
          </p>
        </div>

        {/* Multi-pane timeline card */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-7 divide-x divide-border">
            {systems.map((system, i) => (
              <div
                key={i}
                className="p-6 bg-gradient-to-b from-card to-card/50 hover:from-accent/5 transition-colors"
              >
                <div className="text-sm font-mono text-accent mb-3">{system.name}</div>
                <div className="text-2xl font-bold text-foreground mb-2">{system.data}</div>
                <div className="text-xs text-muted-foreground">
                  {Math.floor(Math.random() * 100)}% complete
                </div>
                <div className="mt-3 h-1 bg-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent to-accent/60 rounded-full"
                    style={{ width: `${Math.floor(Math.random() * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-lg text-foreground">
            The truth is scattered. <span className="text-accent font-semibold">Integration requires continuity.</span>
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── 03: The Bridge Section ─────────────────────────────────────────────
function BridgeSection() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background to-background/80 py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            The Invisible Substrate
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            IntegrateWise is not another system to learn or migrate into. It&apos;s a thin,
            non-invasive layer sitting beneath your existing stack.
          </p>
        </div>

        {/* Architecture diagram */}
        <div className="relative bg-card border border-border rounded-2xl p-12 overflow-hidden">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="relative z-10">
            {/* Top layer: Systems */}
            <div className="flex justify-between mb-12 relative">
              {["Salesforce", "Zendesk", "Linear", "Slack", "GitHub"].map((sys, i) => (
                <div
                  key={i}
                  className="px-4 py-2 bg-accent/10 border border-accent/30 rounded-lg text-sm font-mono text-accent"
                >
                  {sys}
                </div>
              ))}
            </div>

            {/* Connection lines */}
            <svg className="absolute inset-0 w-full h-full opacity-20" style={{ pointerEvents: "none" }}>
              <line x1="15%" y1="60px" x2="15%" y2="120px" stroke="#4a7c59" strokeWidth="1" />
              <line x1="35%" y1="60px" x2="35%" y2="120px" stroke="#4a7c59" strokeWidth="1" />
              <line x1="50%" y1="60px" x2="50%" y2="120px" stroke="#4a7c59" strokeWidth="1" />
              <line x1="65%" y1="60px" x2="65%" y2="120px" stroke="#4a7c59" strokeWidth="1" />
              <line x1="85%" y1="60px" x2="85%" y2="120px" stroke="#4a7c59" strokeWidth="1" />
            </svg>

            {/* Bridge layer */}
            <div className="py-8 px-6 bg-gradient-to-r from-accent/10 via-accent/20 to-accent/10 border border-accent/40 rounded-lg mb-12 text-center">
              <div className="font-semibold text-accent mb-2">IW-Continuity-Bridge</div>
              <p className="text-sm text-muted-foreground">
                Your APIs. Your data. Our orchestration.
              </p>
            </div>

            {/* Bottom layer: Data layer */}
            <div className="flex justify-between items-center">
              {["Unified Timeline", "Entity Graph", "Relationship Map", "Signal Layer"].map(
                (item, i) => (
                  <div
                    key={i}
                    className="text-xs font-mono text-muted-foreground text-center flex-1"
                  >
                    {item}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 04: Connected Ecosystem Section ─────────────────────────────────────────────
function EcosystemSection() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  const nodes = [
    { id: "crm", label: "CRM", angle: 0, data: "Customer Profiles" },
    { id: "support", label: "Support", angle: 51.4, data: "Ticket Timeline" },
    { id: "tasks", label: "Tasks", angle: 102.8, data: "Work Items" },
    { id: "collab", label: "Collaboration", angle: 154.2, data: "Messages" },
    { id: "code", label: "Code", angle: 205.6, data: "Commits" },
    { id: "email", label: "Email", angle: 257, data: "Communications" },
    { id: "analytics", label: "Analytics", angle: 308.4, data: "Performance" },
  ];

  return (
    <section className="min-h-screen bg-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            The Living Network
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every connection you make strengthens the whole. Click any system to see how it connects to the rest.
          </p>
        </div>

        {/* Interactive network visualization */}
        <div className="relative w-full aspect-square max-w-2xl mx-auto bg-card border border-border rounded-2xl flex items-center justify-center">
          {/* Central hub */}
          <div className="absolute w-16 h-16 bg-gradient-to-br from-accent to-accent/60 rounded-full flex items-center justify-center border-4 border-card shadow-lg">
            <span className="text-xs font-bold text-accent-foreground text-center">Your<br/>Company</span>
          </div>

          {/* Nodes arranged in circle */}
          {nodes.map((node, i) => (
            <div key={i} className="absolute w-full h-full" style={{ perspective: "1000px" }}>
              <button
                onClick={() => setHoveredNode(hoveredNode === node.id ? null : node.id)}
                className="absolute w-12 h-12 bg-card border-2 border-accent/40 rounded-full flex items-center justify-center text-xs font-bold text-accent hover:border-accent hover:bg-accent/10 transition-all cursor-pointer group"
                style={{
                  left: "50%",
                  top: "50%",
                  transform: `rotate(${node.angle}deg) translateY(-150px) rotate(-${node.angle}deg)`,
                }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                {node.label}
                {hoveredNode === node.id && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs px-2 py-1 rounded whitespace-nowrap z-20">
                    {node.data}
                  </div>
                )}
              </button>

              {/* Connection line to center */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <line
                  x1="50%"
                  y1="50%"
                  x2={`calc(50% + ${Math.cos((node.angle * Math.PI) / 180) * 150}px)`}
                  y2={`calc(50% + ${Math.sin((node.angle * Math.PI) / 180) * 150}px)`}
                  stroke={hoveredNode === node.id ? "#4a7c59" : "#4a7c5933"}
                  strokeWidth={hoveredNode === node.id ? 2 : 1}
                  className="transition-all"
                />
              </svg>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center text-muted-foreground">
          <p>One connected ecosystem, optimized for the work that matters</p>
        </div>
      </div>
    </section>
  );
}

// ─── 05: Collapse Section ─────────────────────────────────────────────
function CollapseSection() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background to-background/90 py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Left: From chaos... */}
          <div>
            <div className="mb-8">
              <span className="text-sm font-mono text-accent mb-2 block">FROM</span>
              <h2 className="text-4xl font-bold text-foreground mb-4">Scattered Context</h2>
              <p className="text-muted-foreground">
                Every tool holds one piece. Every person holds the rest. The cognitive load compounds
                every day.
              </p>
            </div>

            {/* Chaos visualization */}
            <div className="space-y-2">
              {["Email from client", "Slack thread", "Ticket #432", "Comment in Jira", "Note in Salesforce"].map(
                (item, i) => (
                  <div
                    key={i}
                    className="px-4 py-2 bg-background border border-border rounded text-sm text-muted-foreground"
                  >
                    {item}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Right: To simplicity... */}
          <div>
            <div className="mb-8">
              <span className="text-sm font-mono text-accent mb-2 block">TO</span>
              <h2 className="text-4xl font-bold text-foreground mb-4">Unified Clarity</h2>
              <p className="text-muted-foreground">
                One distraction-free workspace. One context. All the information you need, whenever
                you need it.
              </p>
            </div>

            {/* Simplified workbench preview */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-lg">
              <div className="text-sm font-mono text-accent mb-4">Good morning, Sarah</div>
              <div className="space-y-3">
                <div className="h-2 bg-accent/20 rounded w-3/4" />
                <div className="h-2 bg-accent/20 rounded w-full" />
                <div className="h-2 bg-accent/20 rounded w-5/6" />
              </div>
              <div className="mt-6 pt-4 border-t border-border text-xs text-muted-foreground">
                Everything you need for today
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 06: Twin Section ─────────────────────────────────────────────
function TwinSection() {
  return (
    <section className="min-h-screen bg-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            AI as a Consequence
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Because your context is already assembled, your Twin already knows what to do.
          </p>
        </div>

        {/* Context + Twin flow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          {/* Context block */}
          <div className="bg-card border border-border rounded-xl p-8">
            <div className="text-sm font-mono text-accent mb-4">CONTEXT ASSEMBLED</div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>• Last 5 customer interactions</div>
              <div>• Open opportunities</div>
              <div>• Recent communications</div>
              <div>• Related tasks</div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <ArrowRight className="text-accent" size={32} />
          </div>

          {/* Twin output */}
          <div className="bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/40 rounded-xl p-8">
            <div className="text-sm font-mono text-accent mb-4">TWIN PREPARES</div>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div>✓ QBR brief drafted</div>
              <div>✓ Action items proposed</div>
              <div>✓ Risk flags identified</div>
              <div>✓ Ready for approval</div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground max-w-2xl mx-auto">
            No magic. No surprises. Just the right information, at the right time, in the right way.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── 07: Capabilities Section ─────────────────────────────────────────────
function CapabilitiesSection() {
  const actions = [
    "Update Salesforce Opportunity",
    "Send Email Follow-up",
    "Create Linear Task",
    "Schedule Meeting",
    "Update Customer Health Score",
    "Post to Slack Channel",
  ];

  return (
    <section className="min-h-screen bg-gradient-to-b from-background/80 to-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            Unified Execution
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From context to action. No tool-switching. No copy-pasting. Pure efficiency.
          </p>
        </div>

        {/* Action buttons grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {actions.map((action, i) => (
            <button
              key={i}
              className="px-6 py-4 bg-card border border-border rounded-lg hover:border-accent hover:bg-accent/5 transition-all text-left group"
            >
              <span className="text-sm font-mono text-accent">{i + 1}.</span>
              <span className="ml-3 text-foreground group-hover:text-accent transition-colors">
                {action}
              </span>
              <ArrowRight
                size={16}
                className="inline-block ml-auto opacity-0 group-hover:opacity-100 transition-opacity"
              />
            </button>
          ))}
        </div>

        <div className="bg-accent/10 border border-accent/40 rounded-xl p-8 text-center">
          <p className="text-foreground font-semibold mb-2">
            Every action is an approval, not a guess.
          </p>
          <p className="text-sm text-muted-foreground">
            You control what the Twin proposes. The Twin never acts without your decision.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── 08: OODA Section ─────────────────────────────────────────────
function OODASection() {
  const steps = [
    { step: "Observe", desc: "The Twin watches your ecosystem" },
    { step: "Orient", desc: "Context is assembled and analyzed" },
    { step: "Decide", desc: "You choose the right path" },
    { step: "Act", desc: "Changes propagate across systems" },
  ];

  return (
    <section className="min-h-screen bg-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            Absolute Control
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The OODA Loop: Observe, Orient, Decide, Act. You own every step.
          </p>
        </div>

        {/* OODA grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {steps.map((item, i) => (
            <div
              key={i}
              className="bg-gradient-to-b from-card to-card/50 border border-border rounded-xl p-8 text-center hover:border-accent transition-all"
            >
              <div className="inline-block w-12 h-12 bg-accent/10 border border-accent/40 rounded-full flex items-center justify-center mb-4">
                <span className="text-lg font-bold text-accent">{i + 1}</span>
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{item.step}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-accent/10 border border-accent/40 rounded-xl p-8">
          <p className="text-center text-foreground font-semibold">
            Safety + Sovereignty + Speed
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            Consequential actions wait for human authority. Your judgment, amplified.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── 09: Flywheel Section ─────────────────────────────────────────────
function FlywheelSection() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background/90 to-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            The Compounding Cycle
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Every decision you make strengthens the next one. Continuity compounds.
          </p>
        </div>

        {/* Flywheel visualization */}
        <div className="relative w-full max-w-md mx-auto aspect-square mb-12">
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Rotating circle */}
            <div className="relative w-full h-full">
              <svg className="w-full h-full" viewBox="0 0 400 400">
                <circle cx="200" cy="200" r="150" fill="none" stroke="#4a7c5920" strokeWidth="1" />
                <circle cx="200" cy="200" r="100" fill="none" stroke="#4a7c5940" strokeWidth="1" />
              </svg>

              {/* Stages */}
              {["Action", "Learning", "Integration", "Context"].map((stage, i) => (
                <div
                  key={i}
                  className="absolute w-20 h-20 bg-card border border-accent/40 rounded-lg flex items-center justify-center text-xs font-bold text-accent"
                  style={{
                    left: "50%",
                    top: "50%",
                    transform: `rotate(${i * 90}deg) translateX(120px) rotate(-${i * 90}deg) translate(-50%, -50%)`,
                  }}
                >
                  {stage}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <p className="text-foreground font-semibold mb-3">
            Every decision is a signal. Every signal strengthens the Twin.
          </p>
          <p className="text-sm text-muted-foreground">
            The next recommendation is always smarter than the last one.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── 10: Role Specificity Section ─────────────────────────────────────────────
function RoleSection() {
  const [selectedRole, setSelectedRole] = useState<"cso" | "manager" | "exec">("cso");

  const views = {
    cso: {
      title: "Customer Success Officer",
      metrics: ["Customer Health", "Renewal Risk", "Expansion Opportunities", "Support Volume"],
      focus: "Account-level operational load",
    },
    manager: {
      title: "Team Manager",
      metrics: ["Team Capacity", "Deal Pipeline", "Response Times", "Customer Satisfaction"],
      focus: "Team-level performance and bottlenecks",
    },
    exec: {
      title: "Executive",
      metrics: ["Portfolio Health", "Growth Rate", "Team Efficiency", "System Health"],
      focus: "Strategic portfolio and macro trends",
    },
  };

  const current = views[selectedRole];

  return (
    <section className="min-h-screen bg-background py-24 px-6 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-foreground mb-4">
            Role-Specific Lenses
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            One connected ecosystem, optimized for whoever is looking at it.
          </p>
        </div>

        {/* Role selector */}
        <div className="flex gap-4 justify-center mb-12">
          {Object.entries(views).map(([role, data]) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role as "cso" | "manager" | "exec")}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                selectedRole === role
                  ? "bg-accent text-accent-foreground"
                  : "bg-card border border-border text-foreground hover:border-accent"
              }`}
            >
              {data.title}
            </button>
          ))}
        </div>

        {/* View content */}
        <div className="bg-card border border-border rounded-xl p-12">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-foreground mb-2">{current.title}</h3>
            <p className="text-muted-foreground">{current.focus}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {current.metrics.map((metric, i) => (
              <div key={i} className="bg-background rounded-lg p-6 border border-border">
                <div className="text-3xl font-bold text-accent mb-2">
                  {Math.floor(Math.random() * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">{metric}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            One source of truth. Infinite perspectives. All in perfect sync.
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── CTA Section ─────────────────────────────────────────────
function CTASection() {
  return (
    <section className="min-h-screen bg-gradient-to-b from-background to-background/80 py-24 px-6 flex items-center justify-center">
      <div className="max-w-4xl mx-auto w-full text-center">
        <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
          Start simplifying today
        </h2>
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
          Join teams that have cut operational friction in half. No migrations. No disruption. Just
          clarity.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button className="px-8 py-4 bg-accent text-accent-foreground rounded-lg font-semibold hover:bg-accent/90 transition-all">
            Get Started Free
          </button>
          <button className="px-8 py-4 border border-accent/30 rounded-lg font-semibold text-accent hover:bg-accent/5 transition-all">
            Schedule Demo
          </button>
        </div>

        <div className="text-sm text-muted-foreground space-y-2">
          <p>No credit card required • 14-day free trial • Cancel anytime</p>
          <p>Join 500+ teams already connected</p>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ─────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-card border-t border-border py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="font-semibold text-foreground mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Security
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Careers
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Docs
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  API
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Support
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Terms
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} IntegrateWise. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Main Landing Page Component ─────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="bg-background text-foreground overflow-hidden">
      <HeroSection />
      <PainSection />
      <BridgeSection />
      <EcosystemSection />
      <CollapseSection />
      <TwinSection />
      <CapabilitiesSection />
      <OODASection />
      <FlywheelSection />
      <RoleSection />
      <CTASection />
      <Footer />
    </div>
  );
}
=======
 * LandingPage — Marketing entry point for IntegrateWise
 *
 * Ported from the standalone marketing project into the live app.
 * This preserves the Paper/Forest narrative and network-effect scroll story.
 */

import React from "react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground font-iw-sans">
      {/* Placeholder wiring to the marketing narrative/components.
          The visual implementation should be composed here from the
          landed marketing components, adapted to app routing/tokens. */}
      <main className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight">IntegrateWise</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Keep your tools. Connect the work.
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href="/login"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Connect your ecosystem
            </a>
            <a
              href="/app"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
            >
              Open Workbench
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
>>>>>>> 7bbccc1921955c41f051c25da49bd875a2f70624
