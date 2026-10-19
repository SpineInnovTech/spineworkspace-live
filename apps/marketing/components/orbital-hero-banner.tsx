"use client";

import Image from "next/image";
import { Check, ShieldCheck, Sparkles, Target, Layers } from "lucide-react";

interface OrbitalHeroBannerProps {
  mode?: "product" | "corporate";
}

export function OrbitalHeroBanner({ mode = "product" }: OrbitalHeroBannerProps) {
  const isCorporate = mode === "corporate";

  return (
    <div className="relative w-full rounded-3xl border border-[#D8E5F0] bg-white p-5 md:p-8 lg:p-10 shadow-2xl overflow-hidden isolation-auto">
      {/* Ambient Radial Waves */}
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          background:
            "radial-gradient(circle at 100% 0%, #D8ECFC 0%, transparent 45%), radial-gradient(circle at 0% 100%, #EAF7FF 0%, transparent 40%), radial-gradient(circle at 85% 85%, #F5FBFF 0%, #FFFFFF 60%)",
        }}
      />
      <div className="absolute -right-20 -top-20 w-96 h-96 rounded-full bg-[#B8E0FC]/40 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-96 h-96 rounded-full bg-[#D8ECFC]/40 blur-3xl pointer-events-none" />

      {/* Top Banner Navigation Bar */}
      <div className="relative z-20 flex items-center justify-between pb-4 border-b border-[#D8E5F0]/70 mb-6">
        <div className="flex items-center gap-3">
          <Image
            src="/images/spine-logo-mark.png"
            alt="Spine Logo Mark"
            width={36}
            height={32}
            className="h-7 w-auto object-contain"
            priority
          />
          <span className="text-base md:text-lg font-bold tracking-tight text-[#002B64]">
            Spine
            <span className="text-[#0070DC]">
              {isCorporate ? " InnovTech" : "Workspace"}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="font-mono text-xs font-semibold text-[#002B64]">
            {isCorporate ? "spineinnovtech.spineworkspace.com" : "spineworkspace.com"}
          </span>
        </div>
      </div>

      {/* Main 2-Column Hero Body */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Copy Column */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0070DC] bg-[#EAF7FF] border border-[#D8ECFC] px-3 py-1 rounded-full shadow-sm">
              {isCorporate
                ? "ENTERPRISE CONTEXT FABRIC & WORKSPACE"
                : "THE COLLABORATIVE WORKSPACE"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-[#002B64] tracking-tight leading-[1.12] mb-3">
            {isCorporate
              ? "Governing the shared operational context where humans and AI work."
              : "One shared place for humans, AI, and your entire ecosystem."}
          </h1>

          <div className="text-xs sm:text-sm leading-relaxed mb-5 text-[#5E728B]">
            <strong className="text-[#0070DC] font-bold block mb-1">
              AI builds the context. Humans stay in control.
            </strong>
            <span>
              {isCorporate
                ? "Spine InnovTech builds the foundational data fabric powering SpineWorkspace — turning fragmented tools and autonomous AI into unified, trusted execution."
                : "Bring connected work, business goals and human decisions into one place."}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            {isCorporate ? (
              <a
                href="https://spineworkspace.com"
                className="px-5 py-2.5 rounded-xl bg-[#0070DC] hover:bg-[#005EBB] text-white font-bold text-xs shadow-md shadow-[#0070DC]/20 transition-all flex items-center gap-1.5"
              >
                <span>Explore SpineWorkspace Product</span>
                <span className="font-bold">→</span>
              </a>
            ) : (
              <>
                <a
                  href="/contact"
                  className="px-5 py-2.5 rounded-xl bg-[#0070DC] hover:bg-[#005EBB] text-white font-bold text-xs shadow-md shadow-[#0070DC]/20 transition-all"
                >
                  Book a demo
                </a>
                <a
                  href="#how-it-works"
                  className="px-5 py-2.5 rounded-xl bg-white border border-[#D8E5F0] hover:bg-[#F5FBFF] text-[#002B64] font-semibold text-xs shadow-sm transition-all flex items-center gap-1.5"
                >
                  <span>See how it works</span>
                  <span className="text-[#0070DC] font-bold">→</span>
                </a>
              </>
            )}
          </div>

          <p className="text-xs text-[#8293A9] font-medium pt-2 border-t border-[#D8E5F0]/60">
            {isCorporate
              ? "Parent Company of SpineWorkspace · Governed Enterprise Foundation"
              : "Keep your tools. Keep your AI. Move work forward together."}
          </p>
        </div>

        {/* Right Architecture Section: Ingress -> Spine Fabric -> Workbench -> Orbital Loop -> Egress */}
        <div className="lg:col-span-7 relative flex items-center justify-between gap-1 overflow-x-auto lg:overflow-visible py-4">
          
          {/* 1. Left Ingress Stack */}
          <div className="flex flex-col gap-2 z-20 shrink-0">
            {/* Apps: Slack */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#E01E5A" d="M6 15a2 2 0 10-2-2 2 2 0 002 2zm1-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H8a1 1 0 01-1-1z" />
                <path fill="#36C5F0" d="M9 6a2 2 0 10-2 2 2 2 0 002-2zm2 1a1 1 0 01-1 1H8a1 1 0 01-1-1V5a1 1 0 011-1h2a1 1 0 011 1z" />
                <path fill="#2EB67D" d="M18 9a2 2 0 102 2 2 2 0 00-2-2zm-1 2a1 1 0 01-1 1h-2a1 1 0 01-1-1V9a1 1 0 011-1h2a1 1 0 011 1z" />
                <path fill="#ECB22E" d="M15 18a2 2 0 102-2 2 2 0 00-2 2zm-2-1a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1h-2a1 1 0 01-1-1z" />
              </svg>
              <span className="text-[8px] font-bold text-[#002B64] mt-0.5">Apps</span>
            </div>

            {/* Tools: Salesforce */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="#00A1E0">
                <path d="M19.3 10.04a4.4 4.4 0 00-3.32-1.46c-.57 0-1.12.11-1.63.31A6.08 6.08 0 009.2 6.5c-2.76 0-5.1 1.83-5.83 4.38A4.86 4.86 0 000 15.6c0 2.7 2.2 4.9 4.9 4.9h14.2a4.9 4.9 0 004.9-4.9c0-2.48-1.85-4.52-4.26-4.84l-.44-.06-.3-.32-.2-.24z" />
              </svg>
              <span className="text-[8px] font-bold text-[#002B64] mt-0.5">Tools</span>
            </div>

            {/* Plugins: Drive */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#FFBA00" d="M8.2 4.5l5.5 9.5-2.7 4.7-5.5-9.5z" />
                <path fill="#0066DA" d="M14.5 14h8.3l-2.7 4.7H11.8z" />
                <path fill="#00AC47" d="M18.7 4.5L13.2 14 7.7 4.5h11z" />
              </svg>
              <span className="text-[8px] font-bold text-[#002B64] mt-0.5">Plugins</span>
            </div>

            {/* MCP */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#002B64">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4m0 12v4M2 12h4m12 0h4m-3.5-6.5l-2.8 2.8m-7.4 7.4l-2.8 2.8m0-13l2.8 2.8m7.4 7.4l2.8 2.8" stroke="#002B64" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="text-[8px] font-bold text-[#002B64] mt-0.5">MCP</span>
            </div>

            {/* AI Hosts */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <div className="flex items-center gap-0.5">
                <span className="w-2 h-2 rounded-full bg-[#10A37F]" />
                <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
              </div>
              <span className="text-[7.5px] font-bold text-[#002B64] mt-0.5 text-center leading-none">AI Hosts</span>
            </div>
          </div>

          {/* 2. Vertical Spine Fabric Conduit Capsule */}
          <div className="relative z-20 flex flex-col items-center mx-1 shrink-0">
            <div className="w-9 sm:w-10 h-64 sm:h-72 rounded-full bg-gradient-to-b from-[#E0F2FE] via-[#BAE6FD] to-[#E0F2FE] border-2 border-[#38BDF8] shadow-md shadow-[#0284c7]/20 flex flex-col items-center justify-between py-3 relative overflow-hidden">
              <div className="w-5 h-5 rounded-full bg-white border border-[#38BDF8] flex items-center justify-center p-0.5 shadow-sm">
                <Image src="/images/spine-logo-mark.png" alt="Spine" width={16} height={16} className="w-full h-full object-contain" />
              </div>

              <span className="text-[9px] sm:text-[10px] font-black tracking-widest text-[#002B64] [writing-mode:vertical-lr] rotate-180 uppercase select-none">
                SPINE FABRIC
              </span>

              <div className="flex flex-col items-center">
                <Layers className="w-3.5 h-3.5 text-[#0070DC]" />
              </div>
            </div>

            <span className="text-[7.5px] sm:text-[8px] font-bold text-[#0070DC] text-center mt-1 leading-tight">
              Governed<br />context + memory
            </span>
          </div>

          {/* 3. The Central Spine Workbench Card with Orbital Loop */}
          <div className="relative z-10 flex-1 min-w-[280px] max-w-[360px] flex items-center justify-center px-1 sm:px-2">
            
            {/* Top Orbital Track Indicator */}
            <div className="absolute -top-3 z-30 flex items-center gap-1.5 bg-[#EAF7FF] border border-[#0070DC]/30 px-3 py-0.5 rounded-full shadow-sm">
              <span className="text-[9.5px] font-bold text-[#0070DC]">Context + signals</span>
              <span className="text-[#0070DC] font-extrabold text-[10px]">→</span>
            </div>

            {/* Bottom Orbital Return Track Indicator */}
            <div className="absolute -bottom-3 z-30 flex items-center gap-1.5 bg-[#EAF7FF] border border-[#0070DC]/30 px-3 py-0.5 rounded-full shadow-sm">
              <span className="text-[#0070DC] font-extrabold text-[10px]">←</span>
              <span className="text-[9.5px] font-bold text-[#0070DC]">Approved actions + updates</span>
            </div>

            {/* Central Card Deck */}
            <div className="relative z-20 w-full bg-white rounded-2xl border border-[#D8E5F0] shadow-xl p-3 sm:p-3.5 flex flex-col gap-2">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-1.5 border-b border-[#D8E5F0]/60">
                <div className="flex items-center gap-1.5">
                  <Image src="/images/spine-logo-mark.png" alt="Spine" width={16} height={14} className="h-3.5 w-auto object-contain" />
                  <span className="text-[11px] font-bold text-[#002B64]">Spine Workbench</span>
                  <span className="inline-flex items-center gap-1 text-[8px] font-semibold text-[#12B76A] bg-[#E8F9F0] px-1 py-0.2 rounded-full border border-[#12B76A]/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A]" /> Connected
                  </span>
                </div>
                <span className="text-slate-400 font-bold text-xs">•••</span>
              </div>

              {/* Goal Banner */}
              <div className="bg-[#F0F9FF] border border-[#D8ECFC] rounded-lg p-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-md bg-[#EAF7FF] border border-[#B8E0FC] flex items-center justify-center text-[#0070DC]">
                    <Target size={11} />
                  </div>
                  <span className="text-[10px] font-extrabold text-[#002B64]">Goal: Protect renewal</span>
                </div>
                <div className="flex items-center gap-0.5 text-[7.5px] font-bold text-[#0070DC]">
                  <span className="bg-white border border-[#D8ECFC] px-1 rounded">Context</span>
                  <span className="bg-white border border-[#D8ECFC] px-1 rounded">KPIs</span>
                  <span className="bg-white border border-[#D8ECFC] px-1 rounded">Goals</span>
                </div>
              </div>

              {/* Account Anchor */}
              <div className="bg-[#F8FAFC] border border-[#D8E5F0] rounded-lg p-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">🏢</span>
                  <div>
                    <div className="text-[10px] font-bold text-[#002B64]">Northstar Labs</div>
                    <div className="text-[8px] text-[#8293A9]">Renewal in 45 days · ARR $180,000</div>
                  </div>
                </div>
              </div>

              {/* Dual Users: Maya + Spine Twin */}
              <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#D8E5F0] rounded-lg p-1.5">
                <div className="flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center text-[9px]">👩‍💼</div>
                  <span className="text-[9px] font-bold text-[#002B64]">Maya <span className="font-normal text-[#8293A9]">· Account owner ▾</span></span>
                </div>
                <div className="h-3 w-px bg-[#D8E5F0]" />
                <div className="flex items-center gap-1">
                  <div className="w-5 h-5 rounded-full bg-[#EAF7FF] border border-[#D8ECFC] flex items-center justify-center text-[#0070DC] text-[9px]"><Sparkles size={10} /></div>
                  <span className="text-[9px] font-bold text-[#0070DC]">Spine Twin <span className="font-normal text-[#1685F4]">· Context ready ▾</span></span>
                </div>
              </div>

              {/* Evidence & Synthesis Grid */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="bg-white border border-[#D8E5F0] rounded-lg p-1.5 flex flex-col gap-0.5">
                  <span className="text-[8px] font-bold text-[#002B64] flex items-center gap-1">
                    <ShieldCheck size={9} className="text-[#0070DC]" /> Linked evidence
                  </span>
                  <div className="text-[7.5px] text-[#5E728B] space-y-0.5">
                    <div>📄 CRM activity</div>
                    <div>🎧 Support history</div>
                    <div>✉️ Communications</div>
                  </div>
                </div>

                <div className="bg-[#EAF7FF] border border-[#D8ECFC] rounded-lg p-1.5 flex flex-col gap-0.5">
                  <span className="text-[8px] font-bold text-[#0070DC] flex items-center gap-1">
                    <Sparkles size={9} /> Twin synthesis
                  </span>
                  <p className="text-[7.5px] text-[#0A346B] leading-tight">
                    Renewal risks assembled from linked sources.
                  </p>
                </div>
              </div>

              {/* Sovereign Human Gate */}
              <div className="bg-[#F8FAFC] border border-[#D8E5F0] rounded-lg p-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 rounded bg-[#002B64] flex items-center justify-center text-white text-[9px] font-bold">
                    <Check size={9} />
                  </div>
                  <div>
                    <div className="text-[9px] font-bold text-[#002B64]">Review proposed next action</div>
                    <div className="text-[7.5px] text-[#8293A9]">Prepare briefing &amp; confirm plan.</div>
                  </div>
                </div>
                <button className="px-1.5 py-0.5 rounded bg-[#EAF7FF] border border-[#B8E0FC] text-[#0070DC] text-[8.5px] font-bold shadow-sm whitespace-nowrap">
                  Awaiting human approval
                </button>
              </div>

            </div>

          </div>

          {/* 4. Right Egress Destinations */}
          <div className="flex flex-col gap-2 z-20 shrink-0">
            {/* Slack */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#E01E5A" d="M6 15a2 2 0 10-2-2 2 2 0 002 2zm1-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1H8a1 1 0 01-1-1z" />
                <path fill="#36C5F0" d="M9 6a2 2 0 10-2 2 2 2 0 002-2zm2 1a1 1 0 01-1 1H8a1 1 0 01-1-1V5a1 1 0 011-1h2a1 1 0 011 1z" />
                <path fill="#2EB67D" d="M18 9a2 2 0 102 2 2 2 0 00-2-2zm-1 2a1 1 0 01-1 1h-2a1 1 0 01-1-1V9a1 1 0 011-1h2a1 1 0 011 1z" />
                <path fill="#ECB22E" d="M15 18a2 2 0 102-2 2 2 0 00-2 2zm-2-1a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 01-1 1h-2a1 1 0 01-1-1z" />
              </svg>
              <span className="text-[7.5px] font-bold text-[#12B76A] mt-0.5">Updated</span>
            </div>

            {/* Salesforce */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="#00A1E0">
                <path d="M19.3 10.04a4.4 4.4 0 00-3.32-1.46c-.57 0-1.12.11-1.63.31A6.08 6.08 0 009.2 6.5c-2.76 0-5.1 1.83-5.83 4.38A4.86 4.86 0 000 15.6c0 2.7 2.2 4.9 4.9 4.9h14.2a4.9 4.9 0 004.9-4.9c0-2.48-1.85-4.52-4.26-4.84l-.44-.06-.3-.32-.2-.24z" />
              </svg>
              <span className="text-[7.5px] font-bold text-[#12B76A] mt-0.5">Synced</span>
            </div>

            {/* Drive */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#FFBA00" d="M8.2 4.5l5.5 9.5-2.7 4.7-5.5-9.5z" />
                <path fill="#0066DA" d="M14.5 14h8.3l-2.7 4.7H11.8z" />
                <path fill="#00AC47" d="M18.7 4.5L13.2 14 7.7 4.5h11z" />
              </svg>
              <span className="text-[7.5px] font-bold text-[#12B76A] mt-0.5">Created</span>
            </div>

            {/* Jira */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#0052CC">
                <path d="M11.5 2C6.25 2 2 6.25 2 11.5c0 4.2 2.72 7.76 6.54 9l1.46-2.52C7.3 17.18 5.5 14.55 5.5 11.5c0-3.31 2.69-6 6-6s6 2.69 6 6c0 1.25-.38 2.41-1.04 3.38l2.25 1.77C19.78 15.17 20.5 13.43 20.5 11.5 20.5 6.25 16.25 2 11.5 2z" />
              </svg>
              <span className="text-[7.5px] font-bold text-[#12B76A] mt-0.5">Resolved</span>
            </div>

            {/* OpenAI */}
            <div className="bg-white border border-[#D8E5F0] rounded-2xl p-1.5 w-12 sm:w-13 h-12 sm:h-13 flex flex-col items-center justify-center shadow-md">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#10A37F">
                <path d="M22.28 12.37a5.55 5.55 0 00-.47-4.48 5.68 5.68 0 00-3.8-2.7 5.6 5.6 0 00-4.63.76A5.57 5.57 0 009.2 5.07a5.68 5.68 0 00-4.14 2.1 5.6 5.6 0 00-.83 4.62 5.56 5.56 0 00.47 4.49 5.68 5.68 0 003.8 2.7 5.6 5.6 0 004.63-.76 5.57 5.57 0 004.18.88 5.68 5.68 0 004.14-2.1 5.6 5.6 0 00.83-4.63z" />
              </svg>
              <span className="text-[7.5px] font-bold text-[#12B76A] mt-0.5">Prompted</span>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Pill Badge */}
      <footer className="relative z-20 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#D8E5F0]/60 mt-6 text-xs">
        <div className="inline-flex items-center gap-2 bg-[#EAF7FF] border border-[#B8E0FC] px-3.5 py-1.5 rounded-full shadow-sm">
          <Layers className="w-4 h-4 text-[#0070DC]" />
          <span className="text-xs font-extrabold text-[#002B64]">Spine Fabric</span>
          <span className="text-xs text-[#0070DC]">·</span>
          <span className="text-xs font-semibold text-[#0070DC]">Relationships</span>
          <span className="text-xs text-[#0070DC]">·</span>
          <span className="text-xs font-semibold text-[#0070DC]">Continuity</span>
          <span className="text-xs text-[#0070DC]">·</span>
          <span className="text-xs font-semibold text-[#0070DC]">Authority</span>
        </div>

        <div className="text-xs font-medium text-[#8293A9]">
          © Spine InnovTech Private Limited ·{" "}
          <span className="text-[#0070DC] font-semibold">
            {isCorporate ? "spineinnovtech.spineworkspace.com" : "spineworkspace.com"}
          </span>
        </div>
      </footer>
    </div>
  );
}
