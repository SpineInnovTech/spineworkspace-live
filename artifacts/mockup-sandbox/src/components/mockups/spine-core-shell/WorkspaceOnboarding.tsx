import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Building2,
  Check,
  Cpu,
  Layers,
  Shield,
  ShieldCheck,
} from "lucide-react";
import "./_group.css";
import { SpineLogoMark, StatusPill } from "./_shared/SpineBrand";

const STEPS = [
  { num: 1, label: "Identity Verified", done: true },
  { num: 2, label: "Workspace Scope", active: true },
  { num: 3, label: "First Connection", done: false },
  { num: 4, label: "Readiness Check", done: false },
];

const FOCUS_OPTIONS = [
  {
    id: "control-plane",
    title: "Platform Control Plane",
    desc: "Manage organizations, environments, compiled configs, and governed releases.",
    icon: Layers,
    scopeNote: "Defaults to Overview & Configuration Manager",
  },
  {
    id: "integrations-mcp",
    title: "Integrations & MCP",
    desc: "Connect business systems, verify readback, and bind MCP capabilities.",
    icon: Cpu,
    scopeNote: "Defaults to Integration Manager & MCP Pool",
  },
  {
    id: "agentic-ai",
    title: "Agentic AI",
    desc: "Assemble scoped Context Bundles and work with Twin inside Agentic Home.",
    icon: Bot,
    scopeNote: "Defaults to Context & Agentic Home",
  },
  {
    id: "governance",
    title: "Governance",
    desc: "Enforce Plan Freeze, human approvals, Hermes readback, and Fortress Audit.",
    icon: ShieldCheck,
    scopeNote: "Defaults to Approvals & Governance Policies",
  },
];

export function WorkspaceOnboarding() {
  const [orgName, setOrgName] = useState("Acme Corporation");
  const [workspaceName, setWorkspaceName] = useState("Revenue Operations");
  const [industry, setIndustry] = useState("Enterprise SaaS");
  const [profile, setProfile] = useState("Multi-Environment Production");
  const [focus, setFocus] = useState("integrations-mcp");

  return (
    <div className="spine-root min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between">
      {/* Minimal Outside-Shell Top Bar */}
      <header className="h-14 border-b border-[#E2E8F0] bg-white px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <SpineLogoMark size={26} />
          <span className="text-[14px] font-bold tracking-tight text-[#0F172A]">
            SpineWorkspace
          </span>
          <span className="text-[#CBD5E1]">/</span>
          <span className="text-[12px] font-medium text-[#64748B]">
            Workspace Onboarding
          </span>
        </div>

        <div className="flex items-center gap-3">
          <StatusPill tone="verified">
            Identity verified · priya.nair@acme.com
          </StatusPill>
          <StatusPill tone="contract" mono>
            OUTSIDE SHELL
          </StatusPill>
        </div>
      </header>

      {/* Centered 640px Card */}
      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-[640px]">
          {/* 4-Step Progress Header */}
          <div className="mb-6">
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((step) => (
                <div key={step.num} className="flex flex-col gap-1.5">
                  <div
                    className="h-1.5 rounded-full transition-colors"
                    style={{
                      backgroundColor: step.done
                        ? "#059669"
                        : step.active
                          ? "#4F46E5"
                          : "#E2E8F0",
                    }}
                  />
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold spine-mono ${
                        step.done
                          ? "bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]"
                          : step.active
                            ? "bg-[#EEF2FF] text-[#4F46E5] border border-[#C7D2FE]"
                            : "bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]"
                      }`}
                    >
                      {step.done ? <Check className="h-2.5 w-2.5" /> : step.num}
                    </span>
                    <span
                      className={`text-[11px] font-medium truncate ${
                        step.active
                          ? "text-[#0F172A] font-semibold"
                          : step.done
                            ? "text-[#059669]"
                            : "text-[#64748B]"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Main Setup Card */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h1 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
                  Confirm your workspace scope
                </h1>
                <p className="text-[13px] text-[#64748B] mt-1">
                  Set the organization, workspace, and starting operating focus.
                  You can inspect unresolved readiness checks next.
                </p>
              </div>
              <span className="rounded-md bg-[#F1F5F9] px-2 py-1 text-[10px] font-medium text-[#64748B] spine-mono shrink-0">
                STEP 2 OF 4
              </span>
            </div>

            <div className="space-y-4">
              {/* Organization & Workspace Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                    Organization name
                  </label>
                  <div className="relative">
                    <Building2 className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                    Initial workspace
                  </label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>

              {/* Industry & Operating Profile Selects */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                    Industry
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  >
                    <option>Enterprise SaaS</option>
                    <option>Financial Services</option>
                    <option>Healthcare &amp; Life Sciences</option>
                    <option>Manufacturing &amp; Supply Chain</option>
                    <option>Public Sector</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                    Operating profile
                  </label>
                  <select
                    value={profile}
                    onChange={(e) => setProfile(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  >
                    <option>Multi-Environment Production</option>
                    <option>Regulated Dual-Approval</option>
                    <option>Sandbox Evaluation</option>
                    <option>Headless API + Console</option>
                  </select>
                </div>
              </div>

              {/* Primary Operating Focus (4 Selectable Cards) */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[12px] font-medium text-[#334155]">
                    Primary operating focus
                  </label>
                  <span className="text-[11px] text-[#64748B]">
                    Shapes starting checklist only
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {FOCUS_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = focus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFocus(opt.id)}
                        className={`text-left rounded-xl border p-3.5 transition-all ${
                          selected
                            ? "border-[#4F46E5] bg-[#EEF2FF]/60 ring-1 ring-[#4F46E5]"
                            : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                              selected
                                ? "bg-[#4F46E5] text-white"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {selected && (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#4F46E5] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <div className="text-[13px] font-semibold text-[#0F172A]">
                          {opt.title}
                        </div>
                        <p className="text-[11px] text-[#64748B] leading-snug mt-1">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Honest Indigo Notice */}
              <div className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-4 py-3 flex items-start gap-3">
                <Shield className="h-4 w-4 text-[#4F46E5] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[12px] font-semibold text-[#312E81]">
                    Setup does not widen One Access permissions. Discovery is not
                    authorization.
                  </div>
                  <p className="text-[11px] text-[#3730A3] mt-0.5 leading-relaxed">
                    Your workspace starts with the roles already granted to your
                    organization in One Auth. Unresolved prerequisites remain
                    visible in Activity &amp; Readiness.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Action Row */}
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex items-center justify-between">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#64748B] spine-mono">
                  env: prod · sandbox
                </span>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#4338CA]"
                >
                  <span>Create Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Contract Footer */}
      <footer className="h-9 border-t border-[#E2E8F0] bg-white px-8 flex items-center justify-between text-[11px] text-[#64748B] spine-mono">
        <span>ELIGIBLE ORG SCOPE · acme-corp</span>
        <span>SAMPLE DATA · 2026-11-28.PLATFORM-RUNTIME.V1</span>
      </footer>
    </div>
  );
}
