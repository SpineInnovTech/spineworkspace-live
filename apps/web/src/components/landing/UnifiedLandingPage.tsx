/**
 * UnifiedLandingPage — Product-led messaging for IntegrateWise OS
 *
 * IntegrateWise is the world's first Universal Cognitive Operating System:
 * one Unified Intelligence Layer (single source of truth), one workspace (Personal + Work by domain),
 * Think → Govern → Act → Audit. Nothing executes without your approval.
 * Design tokens: Sky + Teal (see docs/DESIGN_TOKENS.md).
 */

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, CheckCircle2, Zap, Shield, BarChart3, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackAnalyticsEvent } from "../../lib/api-client";
import { Card } from "@/components/ui/card";
import { ShowcaseAnimation } from "./ShowcaseAnimation";

const DOMAINS_LIST = [
  { label: "Personal", icon: "👤", desc: "Individual Productivity & Goals" },
  { label: "Account Success", icon: "💚", desc: "Customer Health & Renewals" },
  { label: "RevOps", icon: "💰", desc: "Revenue Tracking & Forecast" },
  { label: "SalesOps", icon: "📞", desc: "Pipeline & Performance" },
  { label: "Marketing", icon: "📢", desc: "Campaigns & Attribution" },
  { label: "Support", icon: "🎧", desc: "Tickets & SLAs" },
  { label: "Finance", icon: "📊", desc: "Billing & Cash Flow" },
  { label: "Legal", icon: "⚖️", desc: "Compliance & Contracts" },
  { label: "HR", icon: "👥", desc: "People & Talent" },
  { label: "Tech", icon: "💻", desc: "Infrastructure & Engineering Ops" },
  { label: "Dynamic", icon: "✨", desc: "Custom Adaptive Workflows" },
  { label: "APAC Console", icon: "🌏", desc: "Full Multi-Tenant Ops" },
];

export function UnifiedLandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        {/* Gradient Background Blurs — Sky + Teal */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute blur-[120px] rounded-full w-[400px] h-[400px] top-[148px] left-[156px] bg-iw-primary/40" />
          <div className="absolute blur-[120px] rounded-full w-[350px] h-[350px] top-[988px] left-[974px] bg-iw-pink/30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-32">
          {/* Overline */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-iw-primary/10 border border-iw-primary/20">
              <span className="text-[10.5px] font-bold tracking-[1.14px] uppercase text-iw-blue-dark">
                ENTERPRISE-GRADE COGNITIVE OPERATING SYSTEM
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-5xl sm:text-[64px] lg:text-[84px] font-black leading-tight tracking-tight text-iw-primary">
              One Spine.
            </h1>
            <h1 className="text-5xl sm:text-[64px] lg:text-[84px] font-black leading-tight tracking-tight text-iw-pink">
              Every Department. You in Control.
            </h1>
          </div>

          {/* Tagline */}
          <p className="text-center text-lg font-medium text-iw-primary/90 max-w-[560px] mx-auto mb-4">
            AI that thinks in context and waits for action.
          </p>
          {/* Subheadline */}
          <p className="text-center text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 max-w-[640px] mx-auto mb-12">
            IntegrateWise is the{" "}
            <strong className="text-slate-700">Universal Cognitive Operating System</strong>: one
            Adaptive Spine (single source of truth),{" "}
            <strong className="text-slate-700">12 Departments × 11 Industries</strong>, and one
            workspace. AI reasons; you approve. Think → Govern → Act → Audit. Enterprise standards:
            full audit trail, governance gates, SOC 2–ready.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24">
            <Button
              size="lg"
              className="h-[59.5px] px-10 text-[15.75px] font-black tracking-[-0.29px] bg-iw-primary hover:bg-iw-blue-dark text-white shadow-lg rounded-full"
              onClick={() => (window.location.hash = "#app")}
            >
              SEE THE WORKSPACE <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-[59.5px] px-10 text-[15.75px] font-black tracking-[-0.29px] border-2 border-iw-pink/30 hover:bg-iw-pink/10 rounded-full text-iw-pink-dark"
            >
              WATCH 2-MIN DEMO
            </Button>
          </div>

          {/* Premium Showcase Animation */}
          <ShowcaseAnimation />
        </div>
      </section>

      {/* How it Works Section — Unified Intelligence Layer → Workspace → Govern */}
      <section className="bg-slate-50 py-24 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-black tracking-tight text-slate-900 mb-4">
              How the Cognitive OS Works
            </h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              One Adaptive Spine (Unified Intelligence Layer). One workspace by department. Every
              action approval-gated, auditable, and enterprise-ready.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
            <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-iw-primary/20 via-iw-primary to-iw-pink/20" />

            <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-white/10 relative overflow-hidden text-left">
              <div className="absolute top-0 left-0 w-1 h-full bg-iw-primary" />
              <Layers className="w-8 h-8 text-iw-primary mb-6" />
              <h3 className="text-xl font-bold text-white mb-3">
                Connectors → Unified Intelligence Layer
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Connectors and loaders feed CRM, billing, docs, and AI into a single source of
                truth. No duplicate schemas — everything flows through the Unified Intelligence
                Layer.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border-2 border-iw-primary shadow-md relative z-10 ring-1 ring-iw-primary/20">
              <div className="w-12 h-12 bg-iw-primary text-white rounded-full flex items-center justify-center font-black text-xl mb-6 mx-auto">
                2
              </div>
              <h3 className="text-xl font-bold text-center mb-3">Work in context</h3>
              <p className="text-slate-500 text-center text-sm leading-relaxed">
                Personal and Work views by domain. Dashboards, queues, and Entity 360 read from the
                Unified Intelligence Layer. AI reasons across the same data.
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-8 border border-white/10 relative overflow-hidden text-left">
              <div className="absolute top-0 left-0 w-1 h-full bg-iw-blue-light" />
              <Shield className="w-8 h-8 text-iw-blue-light mb-6" />
              <h3 className="text-xl font-bold text-white mb-3">Governance Layer</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                AI proposes actions with evidence. You approve or reject. Nothing executes without
                your approval. Every decision is logged.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Integrations Ticker */}
      <section className="bg-white py-16 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10.5px] font-black tracking-[2.19px] uppercase text-slate-400 mb-8">
            CONNECTS TO YOUR EXISTING TOOLS
          </p>
          <div className="flex justify-center items-center gap-16 opacity-40">
            <span className="text-[21px] font-black tracking-[-1.41px] text-iw-primary">
              Salesforce
            </span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-iw-primary">
              HubSpot
            </span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-iw-pink">Stripe</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-iw-pink">Slack</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-iw-primary">Jira</span>
          </div>
        </div>
      </section>

      {/* Proof / Stats Bar */}
      <section
        className="bg-slate-50 py-12 border-y border-gray-100"
        aria-label="Platform credibility metrics"
      >
        <div className="max-w-5xl mx-auto px-6">
          <p className="text-center text-[10.5px] font-black tracking-[2.19px] uppercase text-slate-400 mb-8">
            ENTERPRISE STANDARDS · BUILT FOR SCALE
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-iw-primary">12 × 11</div>
              <div className="text-[13px] text-slate-600 mt-1">Departments × Industries</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-iw-pink">99.4%</div>
              <div className="text-[13px] text-slate-600 mt-1">Entity match rate</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-iw-primary">Governance</div>
              <div className="text-[13px] text-slate-600 mt-1">Approval-gated · Audit trail</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-black text-iw-pink">SOC 2</div>
              <div className="text-[13px] text-slate-600 mt-1">Ready · RBAC · Encrypted</div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-white py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-[42px] font-black leading-tight tracking-tight text-iw-primary mb-2">
              The Four Problems
            </h2>
            <h2 className="text-3xl sm:text-[42px] font-black leading-tight tracking-tight text-iw-pink">
              Without a Cognitive OS
            </h2>
            <p className="text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 max-w-[520px] mx-auto mt-6">
              Teams don't lack talent — they lack one source of truth. Work is scattered across
              tools; AI conversations vanish; nothing executes with a clear audit trail.
            </p>
          </div>

          {/* Problem Cards Grid */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Problem 1: Evaporating Intelligence */}
            <Card className="p-8 border-iw-primary/10 hover:border-iw-primary/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-iw-primary/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-iw-primary" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-iw-blue-dark">
                  Evaporating Intelligence
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-iw-primary mb-3">
                AI CONVERSATIONS DISAPPEAR
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                You have an incredible brainstorming session with ChatGPT, Claude, or Gemini. You
                shape an idea, refine strategy, get clarity. Then the tab closes — and the
                intelligence is gone. Three weeks later, you start over.
              </p>
              <div className="p-4 bg-iw-primary/5 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-iw-blue-dark">
                  You're not building on past insights. You're repeating the same discovery loop.
                </p>
              </div>
            </Card>

            {/* Problem 2: Scattered Truth */}
            <Card className="p-8 border-iw-pink/10 hover:border-iw-pink/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-iw-pink/10 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-iw-pink" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-iw-pink-dark">
                  Scattered Truth
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-iw-pink mb-3">
                NO SINGLE SOURCE OF TRUTH
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                CRM has accounts. Billing has payments. Support has tickets. Slack has real
                conversations. Email has commitments. Each tool holds a piece, but no one sees the
                whole customer.
              </p>
              <div className="p-4 bg-iw-pink/5 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-iw-pink-dark">
                  The data exists. But it's fragmented across systems that don't talk. Without a
                  Unified Intelligence Layer, nothing is unified.
                </p>
              </div>
            </Card>

            {/* Problem 3: Lost Documents */}
            <Card className="p-8 border-iw-primary/10 hover:border-iw-primary/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-iw-primary/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-iw-primary" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-iw-blue-dark">
                  Lost Documents
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-iw-primary mb-3">
                INSIGHTS DON'T SURFACE
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                Strategy docs in Notion. Meeting notes in Google Docs. Contracts in Dropbox.
                Research in PDFs. Each took real effort — but later, no one can find them, and
                insights don't surface when decisions are made.
              </p>
              <div className="p-4 bg-iw-primary/5 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-iw-blue-dark">
                  Knowledge exists, but it's buried in the wrong place at the wrong time.
                </p>
              </div>
            </Card>

            {/* Problem 4: Dead Workflows */}
            <Card className="p-8 border-iw-pink/10 hover:border-iw-pink/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-iw-pink/10 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-iw-pink" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-iw-pink-dark">
                  Dead Workflows
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-iw-pink mb-3">
                NOTHING EXECUTES PROACTIVELY
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                You know a customer is churning, but the account manager doesn't act because the
                data sits in a dashboard no one looks at. Systems don't observe; they just store.
              </p>
              <div className="p-4 bg-iw-pink/5 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-iw-pink-dark">
                  Static dashboards require humans to constantly pull data. Without governance and
                  action loops, software is just a filing cabinet.
                </p>
              </div>
            </Card>
          </div>

          {/* Problem Summary */}
          <div className="text-center mt-20 max-w-2xl mx-auto">
            <p className="text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 mb-4">
              Information exists, but it's scattered. Intelligence exists, but it evaporates.
              Without one Unified Intelligence Layer and one approval gate, work doesn't move
              forward — you move between tools.
            </p>
            <p className="text-[21px] font-black leading-[28px] tracking-[-0.36px]">
              <span className="text-iw-primary">One Unified Intelligence Layer. </span>
              <span className="text-iw-pink">You approve. Then it runs.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="bg-gradient-to-b from-white to-iw-primary/5 py-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-[42px] font-black leading-tight tracking-tight text-iw-primary mb-6 uppercase">
            12 Departments × 11 Industries. One Adaptive Spine. You in Control.
          </h2>
          <p className="text-[17.5px] leading-[24.5px] tracking-[-0.44px] text-slate-500 max-w-[640px] mx-auto mb-16">
            IntegrateWise is the{" "}
            <strong className="text-slate-700">Universal Cognitive Operating System</strong>. One
            Adaptive Spine (single source of truth) powers 12 departments and 11 industry schemas.
            AI reasons; every action goes through governance. Enterprise-grade audit and compliance.
          </p>

          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            <Card className="p-12 border-iw-pink/20 bg-white shadow-xl shadow-iw-pink/5">
              <div className="w-16 h-16 rounded-2xl bg-iw-pink/10 flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-iw-pink" />
              </div>
              <h3 className="text-[21px] font-black leading-[28px] tracking-[-0.88px] text-iw-pink-dark mb-4">
                Nothing Executes Without Approval
              </h3>
              <p className="text-[15.75px] leading-[25.59px] tracking-[-0.29px] text-slate-500">
                AI proposes actions with evidence. Review and approve or reject. Every
                recommendation shows *why* it was made and what will change. Decision-making is your
                job; plumbing is ours.
              </p>
            </Card>

            <Card className="p-12 border-iw-primary/20 bg-white shadow-xl shadow-iw-primary/5">
              <div className="w-16 h-16 rounded-2xl bg-iw-primary/10 flex items-center justify-center mx-auto mb-6">
                <Layers className="w-8 h-8 text-iw-primary" />
              </div>
              <h3 className="text-[21px] font-black leading-[28px] tracking-[-0.88px] text-iw-primary-dark mb-4">
                Adaptive Workflow — Unified Intelligence Layer
              </h3>
              <p className="text-[15.75px] leading-[25.59px] tracking-[-0.29px] text-slate-500">
                The workspace morphs to your department. Sales sees deals; Support sees SLAs; HR
                sees talent. But everyone sits on the same truth. No data silos. No broken context.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 12 Domains Showcase */}
      <section className="bg-slate-900 py-32 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-iw-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-iw-pink rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-6 uppercase">
              12 Departments × 11 Industries.{" "}
              <span className="text-iw-primary">One Adaptive Spine.</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Department-specific workspaces and industry schema extensions, all on one
              enterprise-grade single source of truth.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {DOMAINS_LIST.map((domain, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-2xl hover:bg-white/10 hover:border-white/20 transition-all cursor-default"
              >
                <div className="text-3xl mb-4 group-hover:scale-110 transition-transform origin-left">
                  {domain.icon}
                </div>
                <h4 className="text-lg font-black text-white mb-2 leading-tight uppercase tracking-tight">
                  {domain.label}
                </h4>
                <p className="text-xs text-slate-400 font-medium leading-relaxed">{domain.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="bg-white py-32 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <span className="text-[13px] font-bold tracking-[0.52px] uppercase text-iw-primary">
                USE CASES
              </span>
            </div>
            <h2 className="text-3xl sm:text-[52px] font-bold leading-tight tracking-tight mb-6">
              <span className="text-slate-900">One Unified Intelligence Layer. </span>
              <span className="text-iw-pink">Every department.</span>
            </h2>
            <p className="text-[17px] leading-[27.2px] text-slate-500 max-w-[520px] mx-auto">
              Same Unified Intelligence Layer, same approval gate. RevOps, Customer Success, Sales,
              Marketing, and more — domain-driven Work views and tailored intelligence.
            </p>
          </div>

          {/* Department Navigation */}
          <div className="flex flex-wrap justify-center gap-4 mb-16">
            {[
              "Revenue Operations",
              "Customer Success",
              "Sales",
              "Marketing",
              "Product",
              "Business Operations",
            ].map((dept) => (
              <button
                key={dept}
                className={`h-[41.5px] px-6 rounded-2xl flex items-center gap-2 text-[13px] font-medium transition-all ${
                  dept === "Marketing"
                    ? "bg-iw-primary text-white shadow-lg"
                    : "bg-white border border-gray-200 text-slate-700 hover:border-iw-primary/30 hover:bg-iw-primary/5"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 ${dept === "Marketing" ? "border-white" : "border-slate-700"}`}
                />
                {dept}
              </button>
            ))}
          </div>

          {/* Active Department (Marketing) Content */}
          <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            {/* Left Content */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-iw-primary/10 flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full border-2 border-iw-primary" />
                </div>
                <h3 className="text-[24px] font-bold text-slate-900 tracking-[-0.24px]">
                  Marketing
                </h3>
              </div>

              <p className="text-[16px] leading-[26.4px] text-slate-500 mb-10">
                Connect marketing effort to revenue impact. See which campaigns drive real pipeline
                and which accounts are engaged — not just who opened an email.
              </p>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mb-10">
                <div className="bg-iw-primary/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-iw-primary">3.8x</span>
                  <span className="text-[12px] text-slate-600 mt-1">Better ROI visibility</span>
                </div>
                <div className="bg-iw-pink/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-iw-pink">62%</span>
                  <span className="text-[12px] text-slate-600 mt-1">Less MQL to SQL drop-off</span>
                </div>
                <div className="bg-iw-primary/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-iw-primary">24%</span>
                  <span className="text-[12px] text-slate-600 mt-1">Higher conversion rate</span>
                </div>
              </div>

              {/* Feature List */}
              <ul className="space-y-4 mb-10">
                {[
                  "Multi-touch attribution across tools",
                  "Account-based marketing scoring",
                  "Content engagement tracking vs. revenue",
                  "Campaign performance by segment and cohort",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-iw-pink shrink-0" />
                    <span className="text-[15px] text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="h-[41px] px-6 text-[14px] font-semibold bg-iw-primary hover:bg-iw-primary-dark text-white rounded-2xl"
                onClick={() => {
                  trackAnalyticsEvent({
                    event_type: "cta_get_started",
                    funnel_step: "hero",
                    metadata: { source: "unified_landing" },
                  });
                  window.location.hash = "#app";
                }}
              >
                Get started <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>

            {/* Right Content - Mock UI */}
            <div className="bg-[#f8fafc] rounded-3xl p-10 border border-slate-200">
              <div className="space-y-4">
                {/* AI Recommendation Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[14px] font-semibold text-slate-900">
                      AI Recommendation
                    </span>
                    <span className="bg-amber-500/10 text-amber-600 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      Pending Review
                    </span>
                  </div>
                  <p className="text-[13px] leading-[19.5px] text-slate-600 mb-4">
                    "Account Acme Corp shows 3 risk signals. Recommend escalation to VP-level
                    stakeholder engagement."
                  </p>
                  <div className="flex items-center gap-2">
                    <button className="h-[30px] px-3 bg-iw-primary text-white text-[12px] font-semibold rounded-xl">
                      Approve
                    </button>
                    <button className="h-[30px] px-3 bg-white border border-slate-200 text-slate-600 text-[12px] font-semibold rounded-xl">
                      Reject
                    </button>
                    <button className="h-[30px] px-3 text-slate-500 text-[12px] font-medium ml-1">
                      View Evidence
                    </button>
                  </div>
                </div>

                {/* Health Score Trend Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[14px] font-semibold text-slate-900">
                      Health Score Trend
                    </span>
                    <span className="text-[13px] font-semibold text-iw-pink">82/100</span>
                  </div>
                  <div className="flex items-end gap-1.5 h-16">
                    {[40, 35, 45, 50, 48, 52, 49, 54, 52].map((height, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-iw-pink/20 rounded-t-md"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Unified Intelligence Layer Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-iw-pink/10 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-iw-pink" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-slate-900 mb-1">
                      Unified Intelligence Layer Connected
                    </div>
                    <div className="text-[12px] text-slate-500">
                      12 tools synced · Last updated 2m ago
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries Section */}
      <section className="bg-slate-900 py-32">
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <h2 className="text-[42px] font-black tracking-tight text-white mb-6">
            Enterprise-Ready Cognitive OS
          </h2>
          <p className="text-[18px] text-slate-300 max-w-3xl mx-auto mb-16 leading-relaxed">
            One <span className="text-iw-pink font-bold">Adaptive Spine</span> — single source of
            truth across 12 departments and 11 industries. Governance at every step. Full audit
            trail. SOC 2–ready. Built for scale.
          </p>

          <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
            {[
              "RevOps",
              "Customer Success",
              "Sales",
              "Marketing",
              "Product",
              "Finance",
              "Engineering",
              "Support",
              "Business Ops",
              "IT & Security",
            ].map((industry) => (
              <div
                key={industry}
                className="h-[51px] px-10 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center text-[14px] font-medium text-slate-200"
              >
                {industry}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-iw-primary/5 py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-[42px] font-black leading-tight tracking-tight mb-4">
            <span className="text-iw-primary">Others move data. </span>
            <span className="text-iw-pink">IntegrateWise is the Enterprise Cognitive OS.</span>
          </h2>
          <p className="text-slate-500 text-lg mt-4 max-w-xl mx-auto">
            One Adaptive Spine. 12 × 11. Think → Govern → Act → Audit. Full governance, audit trail,
            and enterprise standards. Nothing runs without your approval.
          </p>
          <div className="mt-12">
            <Button
              size="lg"
              className="h-[52.5px] px-12 text-[12.25px] font-black tracking-[1.21px] uppercase bg-iw-primary hover:bg-[var(--iw-primary-dark)] text-white shadow-lg rounded-full"
              onClick={() => {
                trackAnalyticsEvent({
                  event_type: "cta_see_workspace",
                  funnel_step: "cta_section",
                  metadata: { source: "unified_landing" },
                });
                window.location.hash = "#app";
              }}
            >
              SEE THE WORKSPACE <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
