/**
 * UnifiedLandingPage - Landing page using unified Blue-Teal design tokens
 * 
 * Replaces Figma import with components that use consistent design system.
 * All colors now match the app workspace (Sky Blue + Teal).
 */

import React from "react";
import { ArrowRight, CheckCircle2, Zap, Shield, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function UnifiedLandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        {/* Gradient Background Blurs */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute blur-[120px] rounded-full w-[400px] h-[400px] top-[148px] left-[156px] bg-emerald-500/40" />
          <div className="absolute blur-[120px] rounded-full w-[350px] h-[350px] top-[988px] left-[974px] bg-emerald-500/30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-32">
          {/* Overline */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-[10.5px] font-bold tracking-[1.14px] uppercase text-emerald-700">
                THE STORY OF EFFORTLESS WORK
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="text-center space-y-4 mb-12">
            <h1 className="text-[84px] font-black leading-[92.4px] tracking-[-2.1px] text-[#059669]">
              Work Isn't Hard.
            </h1>
            <h1 className="text-[84px] font-black leading-[92.4px] tracking-[-2.1px] text-[#059669]">
              Fragmented Work Is.
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-center text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 max-w-[580px] mx-auto mb-12">
            Your CRM, email, docs, dashboards, and AI tools live in different places. IntegrateWise brings them into one workspace where intelligence works in context and actions wait for approval.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24">
            <Button
              size="lg"
              className="h-[59.5px] px-10 text-[15.75px] font-black tracking-[-0.29px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0px_25px_50px_0px_rgba(5,150,105,0.3)] rounded-full"
              onClick={() => window.location.hash = '#app'}
            >
              SEE THE WORKSPACE <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              className="h-[59.5px] px-10 text-[15.75px] font-black tracking-[-0.29px] border-2 border-emerald-500/20 hover:bg-emerald-50 rounded-full text-emerald-700"
            >
              WATCH 2-MIN DEMO
            </Button>
          </div>

          {/* Large Workspace Mockup */}
          <div className="max-w-5xl mx-auto rounded-xl border border-gray-200 bg-white shadow-2xl overflow-hidden mt-16 relative">
            <div className="h-10 bg-gray-50 border-b border-gray-200 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="mx-auto bg-white border border-gray-200 rounded-md text-xs text-gray-400 px-12 py-1">app.integratewise.com</div>
            </div>
            <div className="flex h-[500px]">
              {/* Sidebar Mock */}
              <div className="w-48 border-r border-gray-100 bg-gray-50/50 p-4 space-y-4">
                <div className="h-6 w-24 bg-emerald-500/20 rounded-md mb-8" />
                <div className="space-y-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`h-8 rounded-md ${i === 1 ? 'bg-emerald-50 border border-emerald-100' : 'bg-transparent'}`} />
                  ))}
                </div>
              </div>
              {/* Main Content Mock */}
              <div className="flex-1 p-8 bg-white relative">
                <div className="h-8 w-64 bg-gray-100 rounded-md mb-6" />
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="h-24 bg-gray-50 rounded-lg border border-gray-100" />
                  <div className="h-24 bg-gray-50 rounded-lg border border-gray-100" />
                  <div className="h-24 bg-gray-50 rounded-lg border border-gray-100" />
                </div>
                <div className="h-48 bg-gray-50 rounded-lg border border-gray-100" />
                
                {/* AI Overlay Mock */}
                <div className="absolute right-6 top-6 bottom-6 w-72 bg-white border border-gray-200 shadow-xl rounded-xl flex flex-col">
                  <div className="p-4 border-b border-gray-100 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm font-bold">AI Intelligence</span>
                  </div>
                  <div className="p-4 flex-1 space-y-4">
                    <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
                      <div className="text-xs font-semibold text-amber-700 mb-1">Risk Detected</div>
                      <div className="h-2 bg-amber-200 rounded w-full mb-2" />
                      <div className="h-2 bg-amber-200 rounded w-2/3" />
                    </div>
                    <div className="border border-emerald-100 rounded-lg p-3 bg-emerald-50/50">
                      <div className="text-xs font-semibold text-emerald-700 mb-2">Proposed Action</div>
                      <div className="h-8 bg-emerald-600 rounded-md text-white flex items-center justify-center text-xs font-bold shadow-sm">
                        Approve & Execute
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="bg-slate-50 py-24 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-black tracking-tight text-slate-900 mb-4">How IntegrateWise Works</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">A seamless loop from raw data to executed actions, always keeping you in control.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
            <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-emerald-500/20 via-emerald-500 to-emerald-500/20" />
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm relative z-10">
              <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center font-black text-xl mb-6 mx-auto">1</div>
              <h3 className="text-xl font-bold text-center mb-3">Connect your tools</h3>
              <p className="text-slate-500 text-center text-sm leading-relaxed">We ingest data from your CRM, email, billing, and docs into a unified Data Spine.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-emerald-500 shadow-md relative z-10 ring-1 ring-emerald-500/20">
              <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center font-black text-xl mb-6 mx-auto">2</div>
              <h3 className="text-xl font-bold text-center mb-3">Work in context</h3>
              <p className="text-slate-500 text-center text-sm leading-relaxed">Work normally in our unified workspace while AI continuously analyzes context in the background.</p>
            </div>
            
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm relative z-10">
              <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center font-black text-xl mb-6 mx-auto">3</div>
              <h3 className="text-xl font-bold text-center mb-3">Approve actions</h3>
              <p className="text-slate-500 text-center text-sm leading-relaxed">AI proposes targeted actions based on strong evidence. You review, approve, and execute.</p>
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
          <div className="flex justify-center items-center gap-16 opacity-30">
            <span className="text-[21px] font-black tracking-[-1.41px] text-[#059669]">Salesforce</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-[#059669]">HubSpot</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-[#059669]">Stripe</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-[#059669]">Slack</span>
            <span className="text-[21px] font-black tracking-[-1.41px] text-[#059669]">Jira</span>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-white py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-[42px] font-black leading-[46.2px] tracking-[-0.68px] text-[#059669] mb-2">
              The Four Problems
            </h2>
            <h2 className="text-[42px] font-black leading-[46.2px] tracking-[-0.68px] text-[#047857]">
              Draining Every Team
            </h2>
            <p className="text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 max-w-[520px] mx-auto mt-6">
              Modern teams aren't struggling because they lack talent. They're struggling because their work lives in fragments — and every day becomes plumbing.
            </p>
          </div>

          {/* Problem Cards Grid */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Problem 1: Evaporating Intelligence */}
            <Card className="p-8 border-emerald-500/10 hover:border-emerald-500/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-emerald-700">
                  Evaporating Intelligence
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-[#059669] mb-3">
                AI CONVERSATIONS DISAPPEAR
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                You have an incredible brainstorming session with ChatGPT, Claude, or Gemini. You shape an idea, refine strategy, get clarity. Then the tab closes — and the intelligence is gone. Three weeks later, you start over.
              </p>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-emerald-700">
                  You're not building on past insights. You're repeating the same discovery loop.
                </p>
              </div>
            </Card>

            {/* Problem 2: Scattered Truth */}
            <Card className="p-8 border-emerald-500/10 hover:border-emerald-500/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-emerald-700">
                  Scattered Truth
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-[#059669] mb-3">
                EVERY TOOL HOLDS A PIECE
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                CRM has accounts. Billing has payments. Support has tickets. Slack has real conversations. Email has commitments. Each tool holds a piece, but no one sees the whole customer.
              </p>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-emerald-700">
                  The data exists. But it's fragmented across systems that don't talk.
                </p>
              </div>
            </Card>

            {/* Problem 3: Lost Documents */}
            <Card className="p-8 border-emerald-500/10 hover:border-emerald-500/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-emerald-700">
                  Lost Documents
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-[#059669] mb-3">
                INSIGHTS DON'T SURFACE
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                Strategy docs in Notion. Meeting notes in Google Docs. Contracts in Dropbox. Research in PDFs. Each took real effort — but later, no one can find them, and insights don't surface when decisions are made.
              </p>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-emerald-700">
                  Knowledge exists, but it's buried in the wrong place at the wrong time.
                </p>
              </div>
            </Card>

            {/* Problem 4: Constant Plumbing */}
            <Card className="p-8 border-emerald-500/10 hover:border-emerald-500/30 transition-colors bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-[17.5px] font-black tracking-[-0.87px] text-emerald-700">
                  Constant Plumbing
                </h3>
              </div>
              <p className="text-[15.75px] font-black tracking-[3.12px] uppercase text-[#059669] mb-3">
                YOUR JOB BECAME DUCT-TAPE
              </p>
              <p className="text-[14px] leading-[22.75px] tracking-[-0.15px] text-slate-500 mb-6">
                Copy/paste between apps. Export/import spreadsheets. Update the same truth in three places. Chase 'where is that doc?' Rebuild dashboards because numbers don't match.
              </p>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-[12.25px] font-bold italic tracking-[-0.02px] text-emerald-700">
                  You're not doing your job. You're maintaining a broken system of context.
                </p>
              </div>
            </Card>
          </div>

          {/* Problem Summary */}
          <div className="text-center mt-20 max-w-2xl mx-auto">
            <p className="text-[17.5px] leading-[28.44px] tracking-[-0.44px] text-slate-500 mb-4">
              Information exists, but it's scattered. Intelligence exists, but it evaporates. Documents exist, but they don't surface when needed.
            </p>
            <p className="text-[21px] font-black leading-[28px] tracking-[-0.36px]">
              <span className="text-[#059669]">Work doesn't move forward. </span>
              <span className="text-[#047857]">You move between tools.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="bg-gradient-to-b from-white to-emerald-50/30 py-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-[42px] font-black leading-[46.2px] tracking-[-0.68px] uppercase text-[#059669] mb-6">
            A Workspace That Understands Your Work
          </h2>
          <p className="text-[17.5px] leading-[24.5px] tracking-[-0.44px] text-slate-500 max-w-[640px] mx-auto mb-16">
            IntegrateWise is a workspace that brings your fragments together — empowered by AI that continuously turns them into usable intelligence.
          </p>

          {/* Feature Highlight */}
          <Card className="max-w-2xl mx-auto p-12 border-emerald-500/20 bg-white">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-emerald-600" />
            </div>
            <h3 className="text-[21px] font-black leading-[28px] tracking-[-0.88px] text-emerald-700 mb-4">
              Keeps Humans in Control
            </h3>
            <p className="text-[15.75px] leading-[25.59px] tracking-[-0.29px] text-slate-500">
              AI suggests. You decide. Every recommendation includes why it was made, what sources it used, and what will change if executed. Every action is approval-gated and auditable.
            </p>
          </Card>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="bg-white py-32 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <span className="text-[13px] font-bold tracking-[0.52px] uppercase text-emerald-600">
                USE CASES
              </span>
            </div>
            <h2 className="text-[52px] font-bold leading-[57.2px] tracking-[-1.56px] mb-6">
              <span className="text-slate-900">One platform. </span>
              <span className="text-[#059669]">Every department.</span>
            </h2>
            <p className="text-[17px] leading-[27.2px] text-slate-500 max-w-[520px] mx-auto">
              IntegrateWise adapts to how each team works — same data spine, different views, tailored intelligence.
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
              "Business Operations"
            ].map((dept) => (
              <button
                key={dept}
                className={`h-[41.5px] px-6 rounded-2xl flex items-center gap-2 text-[13px] font-medium transition-all ${
                  dept === "Marketing"
                    ? "bg-[#059669] text-white shadow-[0px_10px_15px_0px_rgba(5,150,105,0.2)]"
                    : "bg-white border border-gray-200 text-slate-700 hover:border-emerald-500/30 hover:bg-emerald-50"
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 ${dept === "Marketing" ? "border-white" : "border-slate-700"}`} />
                {dept}
              </button>
            ))}
          </div>

          {/* Active Department (Marketing) Content */}
          <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
            {/* Left Content */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-[#ecfdf5] flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full border-2 border-[#059669]" />
                </div>
                <h3 className="text-[24px] font-bold text-slate-900 tracking-[-0.24px]">Marketing</h3>
              </div>
              
              <p className="text-[16px] leading-[26.4px] text-slate-500 mb-10">
                Connect marketing effort to revenue impact. See which campaigns drive real pipeline and which accounts are engaged — not just who opened an email.
              </p>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 mb-10">
                <div className="bg-[#ecfdf5] rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-[#059669]">3.8x</span>
                  <span className="text-[12px] text-slate-600 mt-1">Better ROI visibility</span>
                </div>
                <div className="bg-[#ecfdf5] rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-[#059669]">62%</span>
                  <span className="text-[12px] text-slate-600 mt-1">Less MQL to SQL drop-off</span>
                </div>
                <div className="bg-[#ecfdf5] rounded-2xl p-4 flex flex-col items-center justify-center text-center h-[100px]">
                  <span className="text-[28px] font-bold text-[#059669]">24%</span>
                  <span className="text-[12px] text-slate-600 mt-1">Higher conversion rate</span>
                </div>
              </div>

              {/* Feature List */}
              <ul className="space-y-4 mb-10">
                {[
                  "Multi-touch attribution across tools",
                  "Account-based marketing scoring",
                  "Content engagement tracking vs. revenue",
                  "Campaign performance by segment and cohort"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#10b981] shrink-0" />
                    <span className="text-[15px] text-slate-700">{item}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="h-[41px] px-6 text-[14px] font-semibold bg-[#059669] hover:bg-emerald-700 text-white rounded-2xl"
                onClick={() => window.location.hash = '#app'}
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
                    <span className="text-[14px] font-semibold text-slate-900">AI Recommendation</span>
                    <span className="bg-amber-500/10 text-amber-600 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      Pending Review
                    </span>
                  </div>
                  <p className="text-[13px] leading-[19.5px] text-slate-600 mb-4">
                    "Account Acme Corp shows 3 risk signals. Recommend escalation to VP-level stakeholder engagement."
                  </p>
                  <div className="flex items-center gap-2">
                    <button className="h-[30px] px-3 bg-[#059669] text-white text-[12px] font-semibold rounded-xl">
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
                    <span className="text-[14px] font-semibold text-slate-900">Health Score Trend</span>
                    <span className="text-[13px] font-semibold text-[#059669]">82/100</span>
                  </div>
                  <div className="flex items-end gap-1.5 h-16">
                    {[40, 35, 45, 50, 48, 52, 49, 54, 52].map((height, i) => (
                      <div 
                        key={i} 
                        className="flex-1 bg-[#10b981]/20 rounded-t-md" 
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Data Spine Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-slate-900 mb-1">Data Spine Connected</div>
                    <div className="text-[12px] text-slate-500">12 tools synced · Last updated 2m ago</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industries Section */}
      <section className="bg-[#022c22] py-32">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-[36px] font-bold text-white tracking-[-0.72px] mb-6">
            Works in any industry
          </h2>
          <p className="text-[16px] leading-[25.6px] text-[#a7f3d0] max-w-[480px] mx-auto mb-16">
            Same modules, same data spine — adapted terminology, entities, and KPIs for your sector.
          </p>

          <div className="flex flex-wrap justify-center gap-4 max-w-5xl mx-auto">
            {[
              "SaaS & IT",
              "Gaming",
              "Education",
              "Healthcare",
              "Finance",
              "Retail",
              "Manufacturing",
              "Media & Entertainment",
              "Logistics",
              "Real Estate"
            ].map((industry) => (
              <div 
                key={industry}
                className="h-[51px] px-10 bg-[#064e3b]/30 border border-[#065f46]/40 rounded-2xl flex items-center justify-center text-[14px] font-medium text-[#a7f3d0]"
              >
                {industry}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-emerald-50/50 py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-[42px] font-black leading-[46.2px] tracking-[-0.68px] uppercase mb-4">
            <span className="text-[#059669]">Others Move Data. </span>
            <span className="text-emerald-700">IntegrateWise Creates Understanding.</span>
          </h2>
          <div className="mt-12">
            <Button
              size="lg"
              className="h-[52.5px] px-12 text-[12.25px] font-black tracking-[1.21px] uppercase bg-[#059669] hover:bg-emerald-700 text-white shadow-[0px_25px_50px_0px_rgba(5,150,105,0.2)] rounded-full"
              onClick={() => window.location.hash = '#app'}
            >
              VIEW ALL 100+ INTEGRATIONS <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
