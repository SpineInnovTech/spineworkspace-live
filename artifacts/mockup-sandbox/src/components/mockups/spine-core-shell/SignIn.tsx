import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import "./_group.css";
import { SpineLogoMark, StatusPill } from "./_shared/SpineBrand";

export function SignIn() {
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [ssoOpen, setSsoOpen] = useState(true);
  const [workDomain, setWorkDomain] = useState("acme.com");
  const [email, setEmail] = useState("priya.nair@acme.com");
  const [password, setPassword] = useState("••••••••••••");

  return (
    <div className="spine-root flex w-full min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Left 45% Midnight Navy Brand Panel */}
      <section className="w-[45%] min-h-screen bg-[#0F172A] text-white px-12 py-10 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle structural grid lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Brand Mark */}
        <div className="relative z-10 flex items-center gap-3">
          <SpineLogoMark size={30} inverted />
          <div>
            <div className="text-[15px] font-bold tracking-tight text-white">
              Spine InnovTech
            </div>
            <div className="text-[11px] text-[#94A3B8] spine-mono">
              SPINE INTELLIGENCE PLATFORM
            </div>
          </div>
        </div>

        {/* Center Promise & Trust Points */}
        <div className="relative z-10 max-w-md my-auto py-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#1E293B]/60 px-3 py-1 text-[11px] font-medium text-[#C7D2FE] mb-6">
            <ShieldCheck className="h-3.5 w-3.5 text-[#818CF8]" />
            <span>One Auth · Governed Access Boundary</span>
          </div>

          <h1 className="text-[32px] font-bold leading-[1.18] tracking-tight text-white mb-5">
            Context you own.
            <br />
            AI you rent.
            <br />
            <span className="text-[#818CF8]">Approval in between.</span>
          </h1>

          <p className="text-[14px] text-[#94A3B8] leading-relaxed mb-8">
            Sign in once to access your organization&apos;s Spine Platform
            control plane, authorized integrations, and Agentic Home without
            broadening scope.
          </p>

          {/* Three Plain Trust Points */}
          <div className="space-y-4 border-t border-[#1E293B] pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-[#34D399] mt-0.5 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Zero authority in any UI
                </div>
                <p className="text-[12px] text-[#94A3B8] leading-snug mt-0.5">
                  Every route, connector, and host session is enforced server-side
                  through One Access and Platform contracts.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-[#34D399] mt-0.5 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Pending destination preserved safely
                </div>
                <p className="text-[12px] text-[#94A3B8] leading-snug mt-0.5">
                  Deep links remain queued until identity, organization, and
                  workspace scope are independently verified.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 text-[#34D399] mt-0.5 shrink-0" />
              <div>
                <div className="text-[13px] font-semibold text-white">
                  Independent readback &amp; Fortress Audit
                </div>
                <p className="text-[12px] text-[#94A3B8] leading-snug mt-0.5">
                  Consequential changes require human approval and provider
                  readback before reconciliation.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Left Footer Metadata */}
        <div className="relative z-10 flex items-center justify-between text-[11px] text-[#64748B] spine-mono border-t border-[#1E293B] pt-4">
          <span>ONE AUTH · OIDC / SAML 2.0</span>
          <span>SAMPLE PREVIEW</span>
        </div>
      </section>

      {/* Right 55% Auth Form Surface */}
      <section className="w-[55%] min-h-screen flex flex-col justify-between px-12 py-8 bg-[#F8FAFC]">
        {/* Top Pending Destination Notice */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-[11px] text-[#475569]">
            <Lock className="h-3.5 w-3.5 text-[#4F46E5]" />
            <span>Requested destination pending verification:</span>
            <span className="spine-mono font-medium text-[#0F172A]">
              /overview
            </span>
          </div>
          <StatusPill tone="contract" mono>
            OUTSIDE SHELL
          </StatusPill>
        </div>

        {/* Centered Auth Card */}
        <div className="w-full max-w-[460px] mx-auto my-auto py-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {/* Tabs: Sign In | Create Account */}
            <div className="grid grid-cols-2 rounded-lg bg-[#F1F5F9] p-1 mb-6">
              <button
                type="button"
                onClick={() => setTab("signin")}
                className={`rounded-md py-2 text-[13px] font-semibold transition-all ${
                  tab === "signin"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setTab("signup")}
                className={`rounded-md py-2 text-[13px] font-semibold transition-all ${
                  tab === "signup"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Stacked Social & Enterprise SSO Buttons */}
            <div className="space-y-2">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#F1F5F9] text-[10px] font-bold text-[#0F172A]">
                  G
                </span>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#0F172A] text-[9px] font-bold text-white">
                  GH
                </span>
                <span>Continue with GitHub</span>
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-[13px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded bg-[#EEF2FF] text-[9px] font-bold text-[#4F46E5]">
                  MS
                </span>
                <span>Continue with Microsoft</span>
              </button>

              {/* Expandable Enterprise SSO */}
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setSsoOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-[13px] font-medium text-[#0F172A] hover:bg-[#F1F5F9]/70 transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Building2 className="h-4 w-4 text-[#4F46E5]" />
                    <span>Enterprise SSO (SAML / OIDC)</span>
                  </span>
                  {ssoOpen ? (
                    <ChevronUp className="h-4 w-4 text-[#64748B]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#64748B]" />
                  )}
                </button>
                {ssoOpen && (
                  <div className="px-3.5 pb-3 pt-1 border-t border-[#E2E8F0] bg-white">
                    <label className="block text-[11px] font-medium text-[#475569] mb-1.5">
                      Work domain lookup
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={workDomain}
                        onChange={(e) => setWorkDomain(e.target.value)}
                        placeholder="company.com"
                        className="flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-[12px] text-[#0F172A] spine-mono focus:border-[#4F46E5] focus:outline-none"
                      />
                      <button
                        type="button"
                        className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-1.5 text-[12px] font-semibold text-[#4F46E5] hover:bg-[#E0E7FF]"
                      >
                        Lookup
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E2E8F0]" />
              </div>
              <div className="relative flex justify-center text-[11px]">
                <span className="bg-white px-3 text-[#64748B]">
                  or continue with work email
                </span>
              </div>
            </div>

            {/* Email & Password Form */}
            <form
              className="space-y-3.5"
              onSubmit={(e) => e.preventDefault()}
            >
              <div>
                <label className="block text-[12px] font-medium text-[#334155] mb-1">
                  Work email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] font-medium text-[#334155]">
                    Password
                  </label>
                  <button
                    type="button"
                    className="text-[11px] font-medium text-[#4F46E5] hover:underline"
                  >
                    Forgot password / Recovery
                  </button>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-[13px] text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#4338CA] transition-colors"
              >
                <span>
                  {tab === "signin" ? "Sign In" : "Create Account"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Invitation & Recovery Footer Row */}
            <div className="mt-4 flex items-center justify-between text-[12px] text-[#64748B]">
              <span>Have a workspace invite?</span>
              <button
                type="button"
                className="font-medium text-[#4F46E5] hover:underline"
              >
                Accept an invitation
              </button>
            </div>
          </div>

          {/* MFA & Passkey Readiness Strip */}
          <div className="mt-3.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[#334155]">
                MFA &amp; Passkey Readiness
              </span>
              <span className="text-[10px] text-[#64748B] spine-mono">
                Enforced post-auth
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="flex items-center justify-between gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#334155] truncate">
                  <Smartphone className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  TOTP
                </span>
                <StatusPill tone="verified" dot={false}>
                  Ready
                </StatusPill>
              </div>
              <div className="flex items-center justify-between gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#334155] truncate">
                  <Fingerprint className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  Passkey
                </span>
                <StatusPill tone="contract" dot={false}>
                  FIDO2
                </StatusPill>
              </div>
              <div className="flex items-center justify-between gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5 min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#334155] truncate">
                  <KeyRound className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  Codes
                </span>
                <StatusPill tone="partial" dot={false}>
                  Setup
                </StatusPill>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Contract Version Footer */}
        <footer className="flex items-center justify-between text-[11px] text-[#64748B] border-t border-[#E2E8F0] pt-4">
          <div className="flex items-center gap-4">
            <a href="#terms" className="hover:text-[#0F172A]">
              Terms
            </a>
            <a href="#privacy" className="hover:text-[#0F172A]">
              Privacy
            </a>
            <a href="#security" className="hover:text-[#0F172A]">
              One Auth Policy
            </a>
          </div>
          <span className="spine-mono text-[10px] text-[#64748B]">
            2026-11-28.PLATFORM-RUNTIME.V1
          </span>
        </footer>
      </section>
    </div>
  );
}
