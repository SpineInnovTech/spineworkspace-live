import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  CircleDot,
  Eye,
  Fingerprint,
  GitBranch,
  Layers3,
  LockKeyhole,
  Network,
  Orbit,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SpineLogo } from "@/components/spine-logo";

const hostExamples = [
  { name: "ChatGPT", detail: "Connected apps discovered", tone: "text-[#9DC8F8]" },
  { name: "Claude", detail: "Connected apps discovered", tone: "text-[#f0a886]" },
  { name: "DIA", detail: "Connected apps discovered", tone: "text-[#d7c7ff]" },
];

const continuitySteps = [
  {
    number: "01",
    title: "Resolve the host",
    description:
      "One Auth establishes the permitted actor, tenant, workspace, and host context. The host stays the owner of its grants.",
  },
  {
    number: "02",
    title: "Discover what is available",
    description:
      "The Discovery Engine records the tools and capabilities the host exposes. Connector entries are projections, not copied credentials.",
  },
  {
    number: "03",
    title: "Hydrate the Spine",
    description:
      "Permitted observations pass through normalization, identity resolution, provenance, and tenant policy before promotion.",
  },
  {
    number: "04",
    title: "Project the work",
    description:
      "The Workbench receives the role-specific slice of entities, context, capabilities, freshness, and approval state.",
  },
];

const outcomes = [
  {
    icon: Layers3,
    title: "One workbench",
    description:
      "Every role works over the same Spine. The projected entities, priorities, and capabilities change, not the product.",
  },
  {
    icon: Eye,
    title: "Context without re-explaining",
    description:
      "The Twin reads the current surface, entity, evidence, freshness, and permitted memory before it responds.",
  },
  {
    icon: Network,
    title: "Continuity across hosts",
    description:
      "Each host communicates with the Spine. The Spine supplies bounded context without an agent-to-agent credential exchange.",
  },
  {
    icon: ShieldCheck,
    title: "Human authority",
    description:
      "The Twin can prepare work and propose an action. Governance and an approval token are required before execution.",
  },
  {
    icon: GitBranch,
    title: "Traceable outcomes",
    description:
      "Canonical state retains tenant scope, source, lineage, freshness, evidence, and the result of governed execution.",
  },
];

const controls = [
  {
    phase: "Observe",
    title: "Store in Spine",
    description: "Capture a durable observation or decision through the governed write path.",
  },
  {
    phase: "Orient",
    title: "Ask your Twin",
    description: "Understand the current work from bounded, evidence-backed context.",
  },
  {
    phase: "Decide",
    title: "Assign your Twin",
    description: "Delegate a bounded draft, analysis, or proposed action. Nothing executes.",
  },
  {
    phase: "Act",
    title: "Approve Twin’s Action",
    description: "Authorize the governed execution path and reconcile the outcome to the Spine.",
  },
];

const runtimeStages = ["Load", "Normalize", "Store", "Think", "Approve", "Act", "Repeat"];

function ContinuityDiagram() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/[0.1] bg-dark-section p-5 shadow-[0_40px_120px_rgba(0,0,0,0.45)] sm:p-7">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(64, 224, 166, 0.14), transparent 34%), linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "auto, 28px 28px, 28px 28px",
        }}
      />

      <div className="relative flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">
          <CircleDot className="h-3.5 w-3.5 text-[#628BEA]" />
          Continuity ledger
        </div>
        <div className="rounded-full border border-[#628BEA]/20 bg-[#628BEA]/[0.07] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#A9C8F9]">
          Tenant scoped
        </div>
      </div>

      <div className="relative mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_28px_minmax(0,1.05fr)_28px_minmax(0,1fr)] lg:items-center">
        <div className="min-w-0 space-y-2.5">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">
            Connected hosts
          </p>
          {hostExamples.map((host) => (
            <div
              key={host.name}
              className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className={`text-[14px] font-semibold ${host.tone}`}>{host.name}</span>
                <LockKeyhole className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
              </div>
              <p className="mt-1 text-[11px] font-medium text-white/40">{host.detail}</p>
              <p className="mt-2 border-t border-white/[0.06] pt-2 text-[10px] text-white/25">
                Grants remain in this host
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center py-1 text-[#628BEA]/60 lg:rotate-[-90deg]">
          <ArrowDown className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 rounded-[22px] border border-[#628BEA]/25 bg-[#628BEA]/[0.06] p-5 shadow-[inset_0_0_48px_rgba(98,139,234,0.035)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#628BEA]/20 bg-dark-section text-[#9FC0F6]">
              <SpineLogo className="h-7 w-7" variant="on-dark" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A9CCFA]/60">
                One Auth entry
              </p>
              <p className="text-[16px] font-semibold tracking-[-0.03em] text-white">
                Tenant Spine
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {[
              "Identity resolved",
              "Tools discovered",
              "Context normalized",
              "Provenance retained",
            ].map((line) => (
              <div
                key={line}
                className="flex items-center gap-2 text-[11px] font-medium text-white/55"
              >
                <Check className="h-3.5 w-3.5 text-[#628BEA]" aria-hidden="true" />
                {line}
              </div>
            ))}
          </div>

          <p className="mt-5 rounded-lg bg-black/20 px-3 py-2.5 text-[10px] leading-relaxed text-white/35">
            Context crosses the governed Spine boundary. Credentials do not.
          </p>
        </div>

        <div className="flex items-center justify-center py-1 text-[#628BEA]/60 lg:rotate-[-90deg]">
          <ArrowDown className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">
            Human surface
          </p>
          <div className="overflow-hidden rounded-[18px] border border-white/[0.1] bg-[#0d1117]">
            <div className="flex items-center gap-1.5 border-b border-white/[0.07] px-4 py-3">
              <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
              <span className="ml-auto text-[9px] font-bold uppercase tracking-[0.14em] text-white/25">
                Workbench
              </span>
            </div>
            <div className="grid grid-cols-[70px_1fr]">
              <div className="border-r border-white/[0.06] p-2.5">
                {["Home", "Work", "Context", "Govern"].map((item, index) => (
                  <div
                    key={item}
                    className={`mb-1 rounded-md px-2 py-1.5 text-[8px] font-semibold ${
                      index === 1 ? "bg-[#628BEA]/10 text-[#A5C6F7]" : "text-white/25"
                    }`}
                  >
                    {item}
                  </div>
                ))}
              </div>
              <div className="p-3">
                <div className="h-2 w-20 rounded-full bg-white/15" />
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="h-14 rounded-lg border border-white/[0.06] bg-white/[0.025]" />
                  <div className="h-14 rounded-lg border border-white/[0.06] bg-white/[0.025]" />
                </div>
                <div className="mt-2 h-20 rounded-lg border border-[#628BEA]/15 bg-[#628BEA]/[0.025] p-2">
                  <div className="h-1.5 w-16 rounded-full bg-[#628BEA]/25" />
                  <div className="mt-2 h-1.5 w-full rounded-full bg-white/[0.06]" />
                  <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-white/[0.06]" />
                </div>
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[10px] font-medium text-white/35">
            <Bot className="h-3.5 w-3.5 text-[#628BEA]" aria-hidden="true" />
            Silent Twin, surfaced only with material value
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpineWorkspaceContent() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-dark-section pb-24 pt-36 sm:pb-32 sm:pt-44">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 18% 18%, rgba(98,139,234,0.10), transparent 28%), radial-gradient(circle at 82% 52%, rgba(109,125,255,0.08), transparent 30%)",
          }}
        />
        <div className="relative mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.2fr] lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.035] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">
                <Sparkles className="h-3.5 w-3.5 text-[#628BEA]" aria-hidden="true" />
                IntegrateWise Workbench · Early access
              </div>
              <h1 className="mt-7 max-w-[700px] text-[48px] font-semibold leading-[0.98] tracking-[-0.055em] text-white sm:text-[64px] lg:text-[68px]">
                One workbench. Every context. You approve what changes.
              </h1>
              <p className="mt-7 max-w-[620px] text-[17px] font-medium leading-[1.65] tracking-[-0.015em] text-white/50 sm:text-[18px]">
                One Auth resolves your identity once per host. The Spine discovers permitted tools,
                preserves their work context, and projects what your role needs. The Silent Twin
                prepares work. Governance controls execution.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#628BEA] px-6 text-[14px] font-bold text-foreground shadow-[0_14px_40px_rgba(98,139,234,0.2)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#628BEA]/50"
                >
                  Request early access
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="#runtime"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/[0.11] bg-white/[0.035] px-6 text-[14px] font-semibold text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/30"
                >
                  See the runtime
                </Link>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3 text-[11px] font-medium text-white/35">
                {[
                  "Host grants stay with the host",
                  "Spine owns canonical truth",
                  "Approval before execution",
                ].map((claim) => (
                  <span key={claim} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#628BEA]/80" aria-hidden="true" />
                    {claim}
                  </span>
                ))}
              </div>
            </div>

            <ContinuityDiagram />
          </div>
        </div>
      </section>

      <section className="bg-[#f3f5f2] py-24 text-foreground sm:py-32">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B4EA7]">
                One Auth to Total Continuity
              </p>
              <h2 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.05em] sm:text-[52px]">
                Discover the ecosystem without copying its credentials.
              </h2>
              <p className="mt-6 max-w-lg text-[16px] font-medium leading-[1.7] text-[#34443c]">
                One Auth reduces repeated setup at the host boundary. The Spine becomes the interop
                layer, so hosts exchange bounded context through IntegrateWise instead of sharing
                provider tokens with one another.
              </p>
            </div>

            <div className="border-t border-[#17241d]/15">
              {continuitySteps.map((step) => (
                <div
                  key={step.number}
                  className="grid gap-3 border-b border-[#17241d]/15 py-7 sm:grid-cols-[70px_190px_1fr] sm:gap-6"
                >
                  <span className="font-mono text-[11px] font-bold text-[#2B4EA7]">
                    {step.number}
                  </span>
                  <h3 className="text-[17px] font-semibold tracking-[-0.025em]">{step.title}</h3>
                  <p className="text-[14px] font-medium leading-[1.65] text-[#4c5b53]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-dark-section py-24 sm:py-32">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#628BEA]">
              What changes for you
            </p>
            <h2 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.05em] text-white sm:text-[52px]">
              Your tools stay where they are. Your work gains continuity.
            </h2>
          </div>

          <div className="mt-14 grid border-l border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-5">
            {outcomes.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="min-h-[280px] border-b border-r border-white/[0.08] p-6 transition-colors hover:bg-white/[0.025] lg:p-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#628BEA]/20 bg-[#628BEA]/[0.07] text-[#93BAF0]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-8 text-[18px] font-semibold tracking-[-0.03em] text-white">
                  {title}
                </h3>
                <p className="mt-3 text-[13px] font-medium leading-[1.7] text-white/55">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f3f5f2] py-24 text-foreground sm:py-32">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B4EA7]">
                The only AI controls
              </p>
              <h2 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.05em] sm:text-[52px]">
                Four buttons keep authority legible.
              </h2>
              <p className="mt-6 max-w-lg text-[16px] font-medium leading-[1.7] text-[#46554d]">
                The Twin is not a permanent panel or a second workspace. It stays silent until you
                ask, assign bounded work, or a material signal deserves attention.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {controls.map((control, index) => (
                <div
                  key={control.title}
                  className="group rounded-[20px] border border-[#18251e]/12 bg-white p-6 shadow-[0_12px_40px_rgba(35,54,44,0.05)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[#2B4EA7]">
                      {control.phase}
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#2B4EA7]/20 text-[10px] font-bold text-[#2B4EA7]">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-8 text-[19px] font-semibold tracking-[-0.035em]">
                    {control.title}
                  </h3>
                  <p className="mt-3 text-[13px] font-medium leading-[1.65] text-[#55645c]">
                    {control.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="runtime" className="scroll-mt-20 bg-dark-section py-24 sm:py-32">
        <div className="mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#628BEA]">
                One governed loop
              </p>
              <h2 className="mt-5 text-[40px] font-semibold leading-[1.05] tracking-[-0.05em] text-white sm:text-[52px]">
                Context becomes action only after approval.
              </h2>
            </div>
            <p className="max-w-xl text-[16px] font-medium leading-[1.7] text-white/55 lg:justify-self-end">
              IntegrateWise does the platform work underneath the Workbench. It loads and normalizes
              evidence, stores canonical truth, assembles context, gates execution, and reconciles
              the observed outcome.
            </p>
          </div>

          <div className="mt-14 overflow-hidden rounded-[24px] border border-white/[0.09] bg-dark-section p-5 sm:p-8">
            <div className="grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {runtimeStages.map((stage, index) => (
                <div key={stage} className="relative">
                  <div
                    className={`rounded-xl border p-4 ${
                      stage === "Think"
                        ? "border-[#8375ff]/30 bg-[#8375ff]/[0.08]"
                        : stage === "Approve"
                          ? "border-[#f0bd66]/30 bg-[#f0bd66]/[0.08]"
                          : "border-white/[0.07] bg-white/[0.025]"
                    }`}
                  >
                    <span className="font-mono text-[9px] font-bold text-white/25">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-5 text-[12px] font-semibold text-white/70">{stage}</p>
                    {stage === "Think" && (
                      <p className="mt-2 text-[9px] font-medium text-[#b6afff]">
                        Twin participates
                      </p>
                    )}
                    {stage === "Approve" && (
                      <p className="mt-2 text-[9px] font-medium text-[#f2ca86]">Human authority</p>
                    )}
                  </div>
                  {index < runtimeStages.length - 1 && (
                    <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 text-white/20 lg:block" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 grid gap-5 border-t border-white/[0.08] pt-10 md:grid-cols-3">
            <div className="flex gap-4">
              <Fingerprint className="mt-0.5 h-5 w-5 shrink-0 text-[#628BEA]" aria-hidden="true" />
              <div>
                <h3 className="text-[14px] font-semibold text-white">You see one surface</h3>
                <p className="mt-2 text-[12px] font-medium leading-[1.65] text-white/50">
                  A role-specific Workbench with current work, context, and available actions.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <Orbit className="mt-0.5 h-5 w-5 shrink-0 text-[#628BEA]" aria-hidden="true" />
              <div>
                <h3 className="text-[14px] font-semibold text-white">The platform composes it</h3>
                <p className="mt-2 text-[12px] font-medium leading-[1.65] text-white/50">
                  Discovery, Pipeline, Spine, Continuity, Capability, Governance, Hermes, and Sync.
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-[#628BEA]" aria-hidden="true" />
              <div>
                <h3 className="text-[14px] font-semibold text-white">Authority never disappears</h3>
                <p className="mt-2 text-[12px] font-medium leading-[1.65] text-white/50">
                  The Twin can propose. Only a governed approval can authorize execution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#628BEA] py-24 text-foreground sm:py-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-black/10" />
        <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-black/10" />
        <div className="relative mx-auto max-w-[1200px] px-6 md:px-10">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B4EA7]">
                Truth you own. AI you rent. Approval in between.
              </p>
              <h2 className="mt-5 max-w-3xl text-[42px] font-semibold leading-[1.02] tracking-[-0.055em] sm:text-[58px]">
                Give your work continuity without giving AI authority.
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#07110c] px-6 text-[14px] font-bold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-black/30"
            >
              Request early access
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
